# Mailler - The Ultimate Mailing Platform

**Mailler** is an advanced, full-featured, and developer-friendly mailing platform. It empowers users to create, manage, and deliver custom forms and emails with ease. With its robust architecture and intuitive design, Mailler is the go-to solution for anyone looking to streamline their mailing processes.

## Features

- **Dynamic Theme-Based Forms**: Generate forms with multiple predefined themes, each with its own visual identity.
- **Programmatic Integration**: Easily integrate Mailler forms into your websites with a developer-friendly API.
- **Hosted and Embeddable Forms**: Serve complete HTML forms or integrate seamlessly into existing websites.
- **Responsive and Accessible Design**: Ensure optimal form rendering and user experience across devices.
- **Theming**: Customize themes with different colors, typography, and layout options.
- **Form Validation and Submission**: Handle form validation on both the frontend and backend for security and reliability.
- **Scalable Architecture**: Built with performance and maintainability in mind to handle growing needs.
- **Comprehensive Testing**: Robust unit, API, and integration tests to ensure reliability and functionality.

## Getting Started

### Prerequisites

- Node.js v14 or later
- MongoDB v4.4 or later
- Git

### Installation

1. Clone the repository:

   ```sh
   git clone https://github.com/ShashwatSen/Mailler.git
   cd Mailler
   ```

2. Install dependencies:

   ```sh
   npm install
   ```

3. Configure environment variables (copy the .env.example file to .env and update the values):

   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/mailler
   SECRET_KEY=your-secret-key
   ```

4. Start the development server:

   ```sh
   npm start
   ```

## API Documentation

### Endpoints

#### Get Forms

**Endpoint:** `/api/v1/forms`

**Method:** `GET`

**Description:** Retrieve all forms.

#### Get Form by ID

**Endpoint:** `/api/v1/forms/:id`

**Method:** `GET`

**Description:** Retrieve a specific form by ID.

#### Create Form

**Endpoint:** `/api/v1/forms`

**Method:** `POST`

**Request Body:**

```json
{
  "websiteId": "string",
  "name": "string",
  "theme": "string",
  "fields": ["string"],
  "recipientEmail": "string"
}
```

**Description:** Create a new form.

#### Update Form

**Endpoint:** `/api/v1/forms/:id`

**Method:** `PATCH`

**Request Body:**

```json
{
  "name": "string",
  "theme": "string",
  "fields": ["string"],
  "recipientEmail": "string"
}
```

**Description:** Update an existing form.

#### Delete Form

**Endpoint:** `/api/v1/forms/:id`

**Method:** `DELETE`

**Description:** Delete an existing form.

### Error Handling

All API endpoints return a consistent error structure:

```json
{
  "success": false,
  "message": "Error message",
  "errors": ["Error details"]
}
```

## Contributing

Contributions are welcome! If you have any ideas, improvements, or bug fixes, please open an issue or submit a pull request.

### Code of Conduct

Please adhere to the [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code-of-conduct/) when interacting with the project.

## License

Mailler is released under the [Apache License 2.0](LICENSE).
