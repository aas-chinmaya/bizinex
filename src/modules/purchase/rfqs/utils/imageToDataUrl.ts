export const imageUrlToDataUrl = async (
  imageUrl?: string | null
): Promise<string | undefined> => {
  if (!imageUrl) return undefined;

  let objectUrl: string | undefined;

  try {
    const response = await fetch(imageUrl, {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Unable to fetch business logo");
    }

    const blob = await response.blob();
    objectUrl = URL.createObjectURL(blob);

    const image = new Image();
    image.src = objectUrl;

    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Unable to process business logo");
    }

    context.drawImage(image, 0, 0);

    return canvas.toDataURL("image/png");
  } catch (error) {
    console.error("Business logo conversion failed:", error);
    return undefined;
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
};