const express = require('express');
const cors = require('cors');
const { generateVideo } = require('./utils/animationGenerator.js');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Video generation endpoint
app.post('/api/generate-video', async (req, res) => {
  try {
    const { settings, palette, duration = 5, fps = 30, width = 800, height = 600 } = req.body;
    
    console.log('Generating video with settings:', { settings, palette, duration, fps, width, height });
    
    const config = {
      settings,
      palette,
      duration,
      fps,
      width,
      height
    };
    
    let progress = 0;
    const videoPath = await generateVideo(config, (p) => {
      progress = p;
      console.log(`Progress: ${Math.round(p * 100)}%`);
    });
    
    // Send the video file
    res.download(videoPath, `rose-quartz-animation-${Date.now()}.mp4`, (err) => {
      if (err) {
        console.error('Error sending file:', err);
      }
      
      // Clean up the video file after sending
      setTimeout(() => {
        try {
          const fs = require('fs');
          fs.unlinkSync(videoPath);
        } catch (cleanupError) {
          console.warn('Failed to cleanup video file:', cleanupError);
        }
      }, 5000);
    });
    
  } catch (error) {
    console.error('Video generation error:', error);
    res.status(500).json({ error: 'Failed to generate video', details: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Video generation endpoint: http://localhost:${PORT}/api/generate-video`);
}); 