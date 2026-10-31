import { Image, ImageStyle } from 'react-native';

const poses = {
  wave: require('../../assets/pengy/pengy-wave.png'),
  face: require('../../assets/pengy/pengy-face.png'),
  heart: require('../../assets/pengy/pengy-heart.png'),
  star: require('../../assets/pengy/pengy-star.png'),
};

export type PengyPose = keyof typeof poses;

type Props = {
  pose: PengyPose;
  size?: number;
  style?: ImageStyle;
};

export function Pengy({ pose, size = 160, style }: Props) {
  return (
    <Image
      source={poses[pose]}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
    />
  );
}
