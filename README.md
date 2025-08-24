# ✨ Rose Quartz Generator

A beautiful, interactive web application that generates stunning rose quartz-inspired geometric patterns with smooth animations and video export capabilities.

## 🌟 Features

- **Dynamic Pattern Generation** - Create unique geometric patterns with customizable settings
- **Smooth Animations** - Fluid point movement with performance-optimized rendering
- **Video Export** - Record animations as WebM video files (5-second clips)
- **Multiple Color Palettes** - Rose, Sage, Lavender, and Ocean themes
- **Real-time Controls** - Adjust grid density, displacement, color variation, and more
- **High-Quality Export** - Export static patterns as high-resolution PNG files
- **Responsive Design** - Works beautifully on desktop and mobile devices

## 🚀 Performance Optimizations

- **Frame Rate Control** - Intelligent frame skipping to maintain smooth 60fps
- **Batch Rendering** - Triangles grouped by opacity for efficient drawing
- **Memory Management** - Proper cleanup of animation frames and event listeners
- **Debounced Resize** - Smooth canvas resizing without performance impact
- **Optimized Mesh Generation** - Limited triangle count for consistent performance

## 🎨 Controls

- **Grid Density** (4-10) - Controls the complexity of the pattern
- **Displacement** (5-80) - Adds randomness to point positions
- **Color Variation** (10-100%) - Controls color diversity within palettes
- **Edge Softness** (0-10px) - Adds blur effects to triangle edges
- **Animation Flow** (0-100%) - Controls animation speed and intensity

## 🎬 Video Generation

- **Server-Side Rendering** - Generates videos without browser rendering
- **MP4 Format** - High-quality, optimized file sizes
- **Programmatic Animation** - Creates smooth 30fps animations
- **Custom Duration** - Generate 5-second clips or longer
- **Background Processing** - No browser slowdown during generation

## 🛠️ Technology Stack

- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development
- **Canvas API** - High-performance 2D rendering
- **Node.js Canvas** - Server-side image generation
- **FFmpeg** - Video encoding and compression
- **Express.js** - Backend API for video generation
- **CSS3** - Modern styling with gradients and animations

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/rose-quartz-generator.git

# Navigate to the project directory
cd rose-quartz-generator

# Install dependencies
npm install

# Start development (React + Server)
npm run dev

# Or start just the React app
npm start

# Or start just the server
npm run server
```

## 🚀 Usage

1. **Generate Patterns**: Adjust the controls to your liking, then click "Generate Pattern"
2. **Animate**: Set "Animation Flow" above 0% to see the pattern come to life
3. **Export**: Use "Export PNG" for static images or "Generate Video" for animated clips
4. **Video Generation**: Click "Generate Video" to create a 5-second MP4 animation
5. **Share**: Download your creations and share them with the world!

**Note**: Video generation requires the server to be running (`npm run dev` or `npm run server`).

## 🎯 Browser Support

- **Chrome/Edge** - Full support including video export
- **Firefox** - Full support including video export
- **Safari** - Full support (video export may have limitations)
- **Mobile Browsers** - Responsive design with touch controls

## 🔧 Development

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📸 Screenshots

[Add screenshots here when available]

---

Made with ❤️ and lots of ✨ by [Your Name]
