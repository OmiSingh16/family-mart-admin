'use client';

/**
 * ImageKit upload — Direct REST API (no SDK)
 * SDK ke "Missing token" aur cache issues avoid karta hai
 */
export async function uploadImage(
  file: File,
  folder = '/products'
): Promise<{ url: string; fileId: string }> {
  // Step 1: Server se auth signature lo
  const authRes = await fetch('/api/imagekit/auth');

  if (!authRes.ok) {
    const error = await authRes.text();
    console.error('Auth failed:', error);
    throw new Error('Authentication failed');
  }

  const { token, expire, signature } = await authRes.json();

  // Step 2: Validate public key
  const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;

  if (!publicKey) {
    throw new Error('ImageKit public key missing');
  }

  // Step 3: FormData banao
  const formData = new FormData();
  formData.append('file', file);
  formData.append(
    'fileName',
    `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
  );
  formData.append('folder', folder);
  formData.append('publicKey', publicKey);
  formData.append('token', token);
  formData.append('expire', String(expire));
  formData.append('signature', signature);
  formData.append('useUniqueFileName', 'true');

  // Step 4: Upload to ImageKit
  const uploadRes = await fetch(
    'https://upload.imagekit.io/api/v1/files/upload',
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!uploadRes.ok) {
    const errorText = await uploadRes.text();
    console.error('ImageKit upload error:', errorText);
    throw new Error('Upload failed');
  }

  const result = await uploadRes.json();

  return {
    url: result.url,
    fileId: result.fileId,
  };
}