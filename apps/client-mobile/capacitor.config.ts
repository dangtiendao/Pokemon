// Capacitor 6 Configuration — Ready for Android (.aab/.apk) & iOS (.ipa)
// Spec: docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md

export interface CapacitorConfigSpec {
  appId: string;
  appName: string;
  webDir: string;
  backgroundColor?: string;
  server?: {
    androidScheme?: 'http' | 'https';
    iosScheme?: string;
    cleartext?: boolean;
  };
  android?: {
    allowMixedContent?: boolean;
    backgroundColor?: string;
    captureInput?: boolean;
    webContentsDebuggingEnabled?: boolean;
  };
  ios?: {
    contentInset?: 'automatic' | 'scrollableAxes' | 'never' | 'always';
    backgroundColor?: string;
    preferredContentMode?: 'recommended' | 'mobile' | 'desktop';
    allowsLinkPreview?: boolean;
  };
  plugins?: {
    SplashScreen?: {
      launchShowDuration?: number;
      launchAutoHide?: boolean;
      backgroundColor?: string;
      showSpinner?: boolean;
      androidScaleType?: string;
    };
    StatusBar?: {
      style?: 'DARK' | 'LIGHT' | 'DEFAULT';
      backgroundColor?: string;
      overlaysWebView?: boolean;
    };
    Keyboard?: {
      resize?: 'body' | 'ionic' | 'native' | 'none';
      resizeOnFullScreen?: boolean;
    };
    PushNotifications?: {
      presentationOptions?: Array<'badge' | 'sound' | 'alert'>;
    };
  };
}

const config: CapacitorConfigSpec = {
  appId: 'com.pokemon.online.pixel',
  appName: 'Pokémon Online — Mobile HD-Pixel',
  webDir: 'dist',
  backgroundColor: '#0d1321',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
    backgroundColor: '#0d1321',
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  ios: {
    contentInset: 'always',
    backgroundColor: '#0d1321',
    preferredContentMode: 'mobile',
    allowsLinkPreview: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: '#0d1321',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0d1321',
      overlaysWebView: true,
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
