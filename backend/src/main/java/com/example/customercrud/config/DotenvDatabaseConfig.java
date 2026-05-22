package com.example.customercrud.config;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.net.URI;
import java.net.URLDecoder;

public final class DotenvDatabaseConfig {

    private DotenvDatabaseConfig() {
    }

    public static void load() {
        String databaseUrl = System.getenv("DATABASE_URL");
        if (isBlank(databaseUrl)) {
            databaseUrl = readDatabaseUrlFromDotenv();
        }

        if (!isBlank(databaseUrl)) {
            applyDatabaseUrl(databaseUrl.trim());
        }
    }

    private static String readDatabaseUrlFromDotenv() {
        File dotenv = new File(".env");
        if (!dotenv.exists()) {
            dotenv = new File("backend/.env");
        }
        if (!dotenv.exists()) {
            return null;
        }

        try (BufferedReader reader = new BufferedReader(new FileReader(dotenv))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String trimmed = line.trim();
                if (trimmed.startsWith("DATABASE_URL=")) {
                    return unquote(trimmed.substring("DATABASE_URL=".length()));
                }
            }
        } catch (Exception ignored) {
            return null;
        }
        return null;
    }

    private static void applyDatabaseUrl(String databaseUrl) {
        if (databaseUrl.startsWith("jdbc:")) {
            setIfMissing("spring.datasource.url", databaseUrl);
            return;
        }

        try {
            URI uri = URI.create(databaseUrl);
            String scheme = uri.getScheme();
            if (!"mysql".equalsIgnoreCase(scheme)) {
                throw new IllegalArgumentException("Only mysql:// DATABASE_URL values are supported by this project.");
            }

            String host = uri.getHost();
            int port = uri.getPort() == -1 ? 3306 : uri.getPort();
            String database = uri.getPath() == null ? "" : uri.getPath();
            String query = uri.getRawQuery();
            String jdbcUrl = "jdbc:mysql://" + host + ":" + port + database
                    + (isBlank(query) ? "?allowPublicKeyRetrieval=true&useSSL=false&serverTimezone=UTC" : "?" + query);

            String userInfo = uri.getRawUserInfo();
            if (!isBlank(userInfo)) {
                String[] parts = userInfo.split(":", 2);
                setIfMissing("spring.datasource.username", decode(parts[0]));
                if (parts.length > 1) {
                    setIfMissing("spring.datasource.password", decode(parts[1]));
                }
            }
            setIfMissing("spring.datasource.url", jdbcUrl);
        } catch (Exception ex) {
            throw new IllegalStateException("Could not parse DATABASE_URL from backend/.env", ex);
        }
    }

    private static void setIfMissing(String key, String value) {
        if (System.getProperty(key) == null && !isBlank(value)) {
            System.setProperty(key, value);
        }
    }

    private static String decode(String value) {
        try {
            return URLDecoder.decode(value, "UTF-8");
        } catch (Exception ex) {
            throw new IllegalArgumentException("Could not decode DATABASE_URL credentials.", ex);
        }
    }

    private static String unquote(String value) {
        if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) {
            return value.substring(1, value.length() - 1);
        }
        return value;
    }

    private static boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
