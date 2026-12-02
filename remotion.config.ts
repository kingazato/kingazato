import { Config } from "@remotion/cli/config";

// Linux cloud container: use the preinstalled Chromium and software WebGL (no GPU here).
Config.setBrowserExecutable("/opt/pw-browsers/chromium");
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("jpeg");
