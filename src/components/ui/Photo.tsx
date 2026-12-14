import NextImage, { type ImageProps } from "next/image";
import { withBasePath } from "@/lib/basePath";

/**
 * next/image with the base path applied to local sources.
 *
 * The static preview on GitHub Pages lives under /vynosium/ and has to use
 * unoptimised images (no image API on static hosting). In that mode Next
 * does not prefix local src strings with basePath, so every photo would
 * 404. Routing all images through here fixes it in one place; on the
 * server build the base path is empty and this is plain next/image.
 */
export default function Photo({ src, ...rest }: ImageProps) {
  const resolved = typeof src === "string" && src.startsWith("/") ? withBasePath(src) : src;
  return <NextImage src={resolved} {...rest} />;
}
