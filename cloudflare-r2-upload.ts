// ============================================================================
// CLOUDFLARE R2 & IMAGE UPLOAD INTEGRATION
// ============================================================================
// File: src/image-upload.ts
// Purpose: Handle product image uploads to Cloudflare R2
// Usage: Upload images via presigned URLs + direct upload
// ============================================================================

import { v4 as uuidv4 } from 'uuid';

interface UploadResponse {
  success: boolean;
  url?: string;
  error?: string;
}

interface ImageMetadata {
  filename: string;
  contentType: string;
  size: number;
  uploadedAt: string;
}

/**
 * Generate Presigned URL for Direct Upload to R2
 * Client uploads directly to R2 without going through Worker
 */
export async function generatePresignedUrl(
  productId: string,
  filename: string,
  env: Env
): Promise<string> {
  const fileKey = `products/${productId}/${uuidv4()}-${filename}`;

  // Note: R2 doesn't support presigned URLs natively yet
  // Use S3 SDK with Cloudflare credentials instead
  // Or upload through Worker

  return `https://majay-cdn.example.com/upload?key=${fileKey}`;
}

/**
 * Upload Image to R2
 * Called from frontend after user selects image
 */
export async function uploadProductImage(
  file: File,
  productId: string,
  env: Env
): Promise<UploadResponse> {
  try {
    // Validate file
    const validMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (!validMimes.includes(file.type)) {
      return { success: false, error: 'Invalid image type' };
    }

    if (file.size > 5 * 1024 * 1024) {
      return { success: false, error: 'Image too large (max 5MB)' };
    }

    // Generate unique filename
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const ext = file.name.split('.').pop() || 'jpg';
    const filename = `${timestamp}-${random}.${ext}`;
    const fileKey = `products/${productId}/${filename}`;

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // Upload to R2
    const uploadResult = await env.MAJAY_BUCKET.put(fileKey, buffer, {
      httpMetadata: {
        contentType: file.type,
        cacheControl: 'public, max-age=86400' // 24 hours
      },
      customMetadata: {
        uploadedAt: new Date().toISOString(),
        productId: productId
      }
    });

    // Return public URL
    const publicUrl = `https://majay-cdn.example.com/${fileKey}`;

    return {
      success: true,
      url: publicUrl
    };

  } catch (error) {
    console.error('Upload error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Delete Image from R2
 */
export async function deleteProductImage(
  fileKey: string,
  env: Env
): Promise<boolean> {
  try {
    await env.MAJAY_BUCKET.delete(fileKey);
    return true;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
}

/**
 * Get Image Metadata from R2
 */
export async function getImageMetadata(
  fileKey: string,
  env: Env
): Promise<ImageMetadata | null> {
  try {
    const object = await env.MAJAY_BUCKET.head(fileKey);
    
    if (!object) return null;

    return {
      filename: fileKey.split('/').pop() || '',
      contentType: object.httpMetadata?.contentType || 'image/jpeg',
      size: object.size,
      uploadedAt: object.customMetadata?.uploadedAt || new Date().toISOString()
    };
  } catch (error) {
    console.error('Metadata error:', error);
    return null;
  }
}

/**
 * List All Product Images
 */
export async function listProductImages(
  productId: string,
  env: Env
): Promise<string[]> {
  try {
    const prefix = `products/${productId}/`;
    const objects = await env.MAJAY_BUCKET.list({ prefix });

    return objects.objects.map(obj => `https://majay-cdn.example.com/${obj.key}`);
  } catch (error) {
    console.error('List error:', error);
    return [];
  }
}

/**
 * Cloudflare Worker Handler for Image Upload
 */
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // POST /api/upload - Upload image
    if (path === '/api/upload' && request.method === 'POST') {
      const formData = await request.formData();
      const file = formData.get('file') as File;
      const productId = formData.get('productId') as string;

      if (!file || !productId) {
        return new Response(JSON.stringify({ error: 'Missing file or productId' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const result = await uploadProductImage(file, productId, env);

      return new Response(JSON.stringify(result), {
        status: result.success ? 200 : 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // GET /api/images/:productId - List images
    if (path.startsWith('/api/images/') && request.method === 'GET') {
      const productId = path.split('/').pop();

      if (!productId) {
        return new Response(JSON.stringify({ error: 'Missing productId' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const images = await listProductImages(productId, env);

      return new Response(JSON.stringify({ images }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // DELETE /api/upload/:key - Delete image
    if (path.startsWith('/api/upload/') && request.method === 'DELETE') {
      const fileKey = decodeURIComponent(path.replace('/api/upload/', ''));
      const success = await deleteProductImage(fileKey, env);

      return new Response(JSON.stringify({ success }), {
        status: success ? 200 : 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response('Not found', { status: 404 });
  }
};

interface Env {
  MAJAY_BUCKET: R2Bucket;
  ENVIRONMENT: string;
}
