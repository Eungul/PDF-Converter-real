# ⚡ Lightening Flash PDF Converter

A high-performance, aesthetically pleasing PDF to Image (JPG/PNG) converter featuring AI-powered contextual analysis using Google Gemini.

## ✨ Features

- **Lightning Fast Conversion**: Client-side PDF rendering using `PDF.js`.
- **High Resolution**: Smart scaling for crisp, professional image exports.
- **AI Contextual Analysis**: Leverages Gemini 3 Flash to automatically suggest file names, summarize content, and generate metadata tags.
- **Bulk Export**: Download all converted pages in a single `.zip` file.
- **Beige Aesthetic**: A clean, modern UI designed for focus and ease of use.
- **Docker Ready**: Deploy anywhere with a single command.

## 🚀 Getting Started

### Prerequisites
- A modern web browser.
- (Optional) [Docker](https://www.docker.com/) for containerized deployment.
- A Google Gemini API Key.

### Running Locally
Since this app uses ES Modules directly in the browser, you can serve it with any static file server:

```bash
# Example using Python
python3 -m http.server 8000
```

Visit `http://localhost:8000` in your browser.

### Running with Docker
```bash
# Build the image
docker build -t flash-pdf .

# Run the container
docker run -p 8080:80 flash-pdf
```
Visit `http://localhost:8080`.

## 🛠 Tech Stack
- **React**: UI Framework.
- **Tailwind CSS**: Styling.
- **PDF.js**: PDF rendering engine.
- **JSZip**: Client-side zip generation.
- **Google Gemini API**: AI analysis.
- **Nginx**: Production web server.

## 🔑 Environment Variables
The app expects a `process.env.API_KEY` to be available for AI features. When deploying to a cloud provider, ensure this variable is injected or configured in your build pipeline.

---
Made with ❤️ by [kimchimaninseoul](https://www.instagram.com/kimchimaninseoul/)
