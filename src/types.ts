export type JarvisActionType =
  | "FLASHLIGHT_ON"
  | "FLASHLIGHT_OFF"
  | "MAKE_CALL"
  | "SEND_SMS"
  | "OPEN_APP"
  | "LAUNCH_APP"
  | "OPEN_CAMERA"
  | "GET_BATTERY_STATUS"
  | "GET_TIME_DATE"
  | "SEARCH_WEB"
  | "SET_ALARM"
  | "NONE";

export interface JarvisActionParams {
  phone_number?: string;
  contact_name?: string;
  message?: string;
  app_name?: string;
  package_name?: string;
  package?: string;
  camera_facing?: "front" | "back";
  query?: string;
  time?: string;
  label?: string;
}

export interface JarvisResponsePayload {
  response_text: string;
  action: JarvisActionType;
  params: JarvisActionParams;
  intent: string;
  confidence: number;
}

export interface DeviceTelemetry {
  batteryLevel: number;
  isCharging: boolean;
  isFlashlightOn: boolean;
  currentTime: string;
  currentDate: string;
  networkStatus: "online" | "offline";
  activeApp: string | null;
  activeCall: {
    contactName: string;
    phoneNumber: string;
    startTime: number;
    duration: number;
  } | null;
  activeSms: {
    contactName: string;
    phoneNumber: string;
    message: string;
  } | null;
  cameraOpen: boolean;
  cameraFacing: "front" | "back";
  activeAlarm?: {
    time: string;
    label: string;
  } | null;
  activeSearch?: {
    query: string;
  } | null;
}

export interface CommandLogItem {
  id: string;
  timestamp: string;
  userPrompt: string;
  response: JarvisResponsePayload;
  executedSuccessfully: boolean;
}

export type AssistantState = "idle" | "listening" | "thinking" | "speaking" | "executing";
