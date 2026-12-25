import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three'

// Match the same-origin CSS background and preload request so all three can reuse the image.
const loader = new TextureLoader().setCrossOrigin(undefined)

export function useMoonTexture() {
  return useLoader(loader, '/moon.jpg')
}
