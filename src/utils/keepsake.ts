import { PAGE_8_CONTENT, SITE_ASSETS } from '../data/content';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawRoundedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  // Cover-fit while preserving aspect ratio
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

export async function downloadDigitalKeepsake(): Promise<boolean> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;

  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    ctx = null;
  }
  if (!ctx) return false;

  // Romantic gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, 1200, 1600);
  bg.addColorStop(0, '#240b36');
  bg.addColorStop(0.55, '#4a1259');
  bg.addColorStop(1, '#1e072d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 1600);

  // Delicate rose-gold editorial border
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 1116, 1516);

  // Header
  ctx.fillStyle = '#fde68a';
  ctx.font = '600 22px Quicksand, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DIGITAL KEEPSAKE  •  FOR YOU ❤️', 600, 112);

  ctx.fillStyle = '#fff8f3';
  ctx.font = 'italic 600 58px Georgia, serif';
  ctx.fillText('Happy Birthday, My Love', 600, 185);

  // Load handwritten letter & personal hand-holding photo
  try {
    const [letterImg, handsImg] = await Promise.all([
      loadImage(SITE_ASSETS.handwrittenLetter),
      loadImage(SITE_ASSETS.finalWishBg),
    ]);

    // Left: Handwritten Letter
    drawRoundedImage(ctx, letterImg, 95, 250, 560, 760, 20);
    ctx.strokeStyle = 'rgba(251, 207, 232, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(95, 250, 560, 760, 20);
    ctx.stroke();

    // Right: Personal Hand-Holding Photo
    drawRoundedImage(ctx, handsImg, 695, 310, 410, 640, 20);
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
    ctx.beginPath();
    ctx.roundRect(695, 310, 410, 640, 20);
    ctx.stroke();
  } catch {
    // Continue with text keepsake even if an image fails to load
  }

  // Final Wish Quote
  ctx.fillStyle = '#fff8f3';
  ctx.font = 'italic 32px Georgia, serif';
  ctx.fillText(
    'No matter how many birthdays come, I hope I get to',
    600,
    1140
  );
  ctx.fillText('celebrate many more with you.', 600, 1188);
  ctx.fillText(PAGE_8_CONTENT.finalMessage[1], 600, 1255);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(PAGE_8_CONTENT.finalMessage[2], 600, 1370);

  ctx.fillStyle = 'rgba(251, 207, 232, 0.78)';
  ctx.font = '500 20px Quicksand, sans-serif';
  ctx.fillText('Forever yours 💗', 600, 1485);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'birthday-keepsake.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
