import sharp from 'sharp';

async function processUserImage() {
    const inputPath = '/home/aditya/.gemini/antigravity/brain/fbdb8433-b39e-4c22-ad89-6e21c2221090/media__1772275904551.png';
    const outputPath = '/home/aditya/.gemini/antigravity/scratch/places-directory/public/underline.png';

    try {
        const { data, info } = await sharp(inputPath)
            .ensureAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true });

        let minX = info.width, minY = info.height, maxX = 0, maxY = 0;

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // To keep only the hand-drawn red stroke:
            // Red channel must be prominently higher than Green & Blue
            if (r > g + 50 && r > b + 50 && r > 100) {
                // Keep it (it's the red stroke)
                // Ensure its alpha stays max
                data[i + 3] = 255;

                const x = (i / 4) % info.width;
                const y = Math.floor((i / 4) / info.width);
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            } else {
                // It's background or anti-aliasing not matching red. Make it transparent.
                data[i + 3] = 0;
            }
        }

        const croppedWidth = maxX - minX + 1;
        const croppedHeight = maxY - minY + 1;

        console.log(`Cropped to: ${croppedWidth}x${croppedHeight} at ${minX}, ${minY}`);

        if (croppedWidth > 0 && croppedHeight > 0) {
            await sharp(data, {
                raw: { width: info.width, height: info.height, channels: 4 }
            })
                .extract({ left: minX, top: minY, width: croppedWidth, height: croppedHeight })
                .png()
                .toFile(outputPath);
            console.log('Successfully extracted the red stroke with a tight bounding box!');
        }
    } catch (err) {
        console.error('Failed to process image:', err);
    }
}

processUserImage();
