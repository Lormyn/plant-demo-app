# Plantagen Demo - Image Generation App

A Next.js application that generates images using Google's Gemini image generation models (Nano Banana and Nano Banana Pro).

## Features

- 🖼️ **Image-only generation** - Models configured to return only images (no text)
- 🔄 **Multiple models** - Choose between Nano Banana (fast) or Nano Banana Pro (high quality)
- 🎨 **Reference images** - Upload up to 3-14 images depending on model
- 📱 **Responsive UI** - Clean interface built with Next.js and Tailwind CSS
- 🔍 **Lightbox view** - Click generated images to view full size

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Key

Create a `.env` file in the root directory:

```bash
GOOGLE_API_KEY=your_api_key_here
```

Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Available Models

- **Nano Banana** (`gemini-2.5-flash-image`) - Fast generation, up to 3 reference images
- **Nano Banana Pro** (`gemini-3-pro-image-preview`) - Higher quality, up to 14 reference images
- **Compare Models** - Generate with both models side-by-side

## Usage

1. **Select a model** from the dropdown
2. **Upload reference images** (optional) - Click to upload or drag and drop
3. **Enter a prompt** describing what you want to generate
4. **Click Generate** to create your image
5. **Download** the result in PNG or JPEG format

## Branch: `google_api_key`

This branch simplifies the configuration by using a single `GOOGLE_API_KEY` for all models instead of separate Vertex AI and Google GenAI configurations.

### Changes from main

- Unified SDK: Uses `@google/genai` for all models
- Simplified environment: Single `GOOGLE_API_KEY` variable
- Response modality: Configured for image-only output

## Tech Stack

- **Framework**: Next.js 16
- **SDK**: Google GenAI SDK (`@google/genai`)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
