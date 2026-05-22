# Customer CRUD App

Full-stack customer management app built with Angular and Spring Boot.

## Tech Stack

- Angular frontend
- Spring Boot backend
- Spring Data JPA / Hibernate ORM
- MySQL database from `backend/.env`

## Backend

```bash
cd backend
mvn spring-boot:run
```

The backend reads `DATABASE_URL` from `backend/.env`.

## Frontend

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/customers` | List customers |
| GET | `/api/customers?search=value` | Search customers |
| GET | `/api/customers/{id}` | Get one customer |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/{id}` | Update customer |
| DELETE | `/api/customers/{id}` | Delete customer |
