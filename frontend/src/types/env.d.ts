declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_API_BASE_URL?: string;
    EXPO_PUBLIC_WS_URL?: string;
    EXPO_PUBLIC_TURN_SERVER_URL?: string;
    EXPO_PUBLIC_TURN_USERNAME?: string;
    EXPO_PUBLIC_TURN_PASSWORD?: string;
    API_BASE_URL?: string;
    WS_URL?: string;
    TURN_SERVER_URL?: string;
    TURN_USERNAME?: string;
    TURN_PASSWORD?: string;
  }
}

declare const process: {
  env: NodeJS.ProcessEnv;
};
