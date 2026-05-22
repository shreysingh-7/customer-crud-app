# Customer CRUD Backend

Spring Boot REST API for managing customers.

## Run

```bash
mvn spring-boot:run
```

The app reads `DATABASE_URL` from `backend/.env`.

## API

| Method | URL | Description |
| --- | --- | --- |
| GET | `/api/customers` | List customers |
| GET | `/api/customers?search=value` | Search customers |
| GET | `/api/customers/{id}` | Get one customer |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/{id}` | Update customer |
| DELETE | `/api/customers/{id}` | Delete customer |
