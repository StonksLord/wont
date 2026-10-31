import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export type PhotoCaptureResult =
  | { status: 'captured'; base64: string; uri: string }
  | { status: 'canceled' }
  | { status: 'denied' };

// Long-edge cap before upload: keeps requests fast on LAN and well inside
// the scanner's vision sweet spot.
const PHOTO_MAX_WIDTH = 1024;

export async function captureHabitPhoto(): Promise<PhotoCaptureResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return { status: 'denied' };

  let result: ImagePicker.ImagePickerResult;
  try {
    // Camera only, no gallery: the photo has to be taken right now.
    result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      cameraType: ImagePicker.CameraType.back,
    });
  } catch (error) {
    // Simulators have no camera; fall back to the photo library in dev
    // so the flow stays testable end to end.
    if (!__DEV__) throw error;
    result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
  }

  const asset = !result.canceled ? result.assets?.[0] : undefined;
  if (!asset) return { status: 'canceled' };

  const context = ImageManipulator.manipulate(asset.uri);
  if (asset.width > PHOTO_MAX_WIDTH) {
    context.resize({ width: PHOTO_MAX_WIDTH });
  }
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.6, base64: true });
  if (!saved.base64) throw new Error('Could not read the photo');
  // The resized file's uri lets the scan sheet show the photo Pengy is looking at.
  return { status: 'captured', base64: saved.base64, uri: saved.uri };
}
