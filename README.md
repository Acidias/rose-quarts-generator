# Rose Quartz Polygon Generator

A beautiful, highly optimized React application that generates triangulated polygon patterns with customizable settings and real-time animation.

## Features

- **Real-time Pattern Generation**: Create beautiful triangulated patterns with customizable grid density and displacement
- **Color Palettes**: Choose from 4 beautiful color palettes (Rose Quartz, Sage Green, Lavender, Ocean Blue)
- **Live Controls**: Adjust grid density, displacement, color variation, edge softness, and animation speed
- **Smooth Animation**: Real-time animation with customizable flow speed
- **Export Functionality**: Export your generated patterns as PNG images
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **High Performance**: Optimized rendering with efficient algorithms and memoization

## Technology Stack

- **React 18** with TypeScript
- **Canvas API** for high-performance rendering
- **Custom Hooks** for state management and optimization
- **CSS3** with modern design patterns
- **Responsive Design** with mobile-first approach

## Key Optimizations

1. **Memoized Components**: All components use React.memo and useMemo for optimal re-rendering
2. **Efficient Canvas Rendering**: Custom hook for optimized canvas operations
3. **Debounced Resize**: Smooth window resize handling
4. **Precomputed Values**: Random values and colors are precomputed for better performance
5. **Limited Triangle Count**: Maximum 400 triangles to ensure smooth performance
6. **RequestAnimationFrame**: Smooth 60fps animations

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd rose-quartz-generator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm run build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm run eject` - Ejects from Create React App (one-way operation)

## Usage

### Controls

- **Grid Density**: Controls the number of triangles (4-10)
- **Displacement**: Controls the randomness of point positions (5-80)
- **Color Variation**: Controls color mixing within the palette (10-100%)
- **Edge Softness**: Controls the blur effect on triangle edges (0-10px)
- **Animation Flow**: Controls the animation speed (0-100%)

### Color Palettes

- **Rose Quartz**: Soft pink and rose tones
- **Sage Green**: Calming green and sage tones
- **Lavender**: Beautiful purple and lavender tones
- **Ocean Blue**: Serene blue and ocean tones

### Export

Click the "Export PNG" button to download your generated pattern as a high-quality PNG image.

## Project Structure

```
src/
├── components/          # React components
│   ├── Canvas.tsx      # Canvas rendering component
│   ├── Controls.tsx    # Main controls component
│   ├── ControlSlider.tsx # Reusable slider component
│   ├── ColorPalette.tsx # Color palette display
│   └── PresetButtons.tsx # Preset selection buttons
├── hooks/              # Custom React hooks
│   ├── useCanvasRenderer.ts # Canvas rendering logic
│   └── usePolygonGenerator.ts # Main state management
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   ├── meshGenerator.ts # Mesh generation algorithms
│   └── palettes.ts     # Color palette definitions
├── App.tsx             # Main application component
├── App.css             # Main styles
└── index.tsx           # Application entry point
```

## Performance Features

- **Efficient Mesh Generation**: Optimized algorithms for triangle generation
- **Canvas Optimization**: High-performance canvas rendering with proper scaling
- **Memory Management**: Proper cleanup of animation frames and event listeners
- **Responsive Canvas**: Automatic canvas resizing with proper pixel ratio handling

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

This project is open source and available under the MIT License.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Acknowledgments

- Inspired by modern design patterns and geometric art
- Built with performance and user experience in mind
- Uses modern React patterns and TypeScript for type safety
