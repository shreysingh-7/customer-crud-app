package com.example.customercrud;

import com.example.customercrud.config.DotenvDatabaseConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CustomerCrudApplication {

    public static void main(String[] args) {
        DotenvDatabaseConfig.load();
        SpringApplication.run(CustomerCrudApplication.class, args);
    }
}
