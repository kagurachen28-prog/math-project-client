import { theme } from 'antd';
const { useToken, defaultConfig } = theme;

// 定义所有渐变配色方案（亮色/暗色）
const gradientPalette = {
  light: {
    tech: 'linear-gradient(137deg, #F0F7FF 0%, #EDE2FF 100%)',
    nature: 'linear-gradient(137deg, #F2FFE5 0%, #E8FFEF 100%)',
    warm: 'linear-gradient(137deg, #FFF8E5 0%, #FFEFE7 100%)',
    minimal: 'linear-gradient(137deg, #FAFAFA 0%, #F0F0F0 100%)',
    dreamy: 'linear-gradient(137deg, #FFF0FB 0%, #F5E7FF 100%)',
    ocean: 'linear-gradient(137deg, #E5FFFF 0%, #E7F9FF 100%)',
    earth: 'linear-gradient(137deg, #FFF5E5 0%, #FFEFE0 100%)',
    vibrant: 'linear-gradient(137deg, #FFEEF0 0%, #FFE7F5 100%)',
    cool: 'linear-gradient(137deg, #F0F9FF 0%, #E5F0FF 100%)',
    neutral: 'linear-gradient(137deg, #F5F5FF 0%, #F0F0FF 100%)',
  },
  dark: {
    tech: 'linear-gradient(137deg, #0A1942 0%, #1E0B3D 100%)',
    nature: 'linear-gradient(137deg, #1A3A1D 0%, #0D2E1A 100%)',
    warm: 'linear-gradient(137deg, #3A2600 0%, #3D1A0B 100%)',
    minimal: 'linear-gradient(137deg, #262626 0%, #1F1F1F 100%)',
    dreamy: 'linear-gradient(137deg, #3D0B3A 0%, #2E0B3D 100%)',
    ocean: 'linear-gradient(137deg, #0B3D3D 0%, #0A2D42 100%)',
    earth: 'linear-gradient(137deg, #3D2E0B 0%, #42210A 100%)',
    vibrant: 'linear-gradient(137deg, #420A1A 0%, #3D0B2E 100%)',
    cool: 'linear-gradient(137deg, #0A1F42 0%, #0B1A3D 100%)',
    neutral: 'linear-gradient(137deg, #1F1F3D 0%, #1A1A3D 100%)',
  },
};

function useIsDarkMode() {
  const { token } = useToken();
  return token.colorBgBase === defaultConfig.dark?.colorBgBase;
}

function useGradient(paletteName) {
  const isDark = useIsDarkMode();
  const palette = isDark ? gradientPalette.dark : gradientPalette.light;
  return palette[paletteName] || palette.tech; // 默认返回tech风格
}

export function useTechGradient()
{
    return useGradient('tech');
};


export function useNatureGradient() {
    return useGradient('nature');
  }
  
  export function useWarmGradient() {
    return useGradient('warm');
  }
  
  export function useMinimalGradient() {
    return useGradient('minimal');
  }
  
  export function useDreamyGradient() {
    return useGradient('dreamy');
  }
  
  export function useOceanGradient() {
    return useGradient('ocean');
  }
  
  export function useEarthGradient() {
    return useGradient('earth');
  }
  
  export function useVibrantGradient() {
    return useGradient('vibrant');
  }
  
  export function useCoolGradient() {
    return useGradient('cool');
  }
  
  export function useNeutralGradient() {
    return useGradient('neutral');
  }