# tsgc-library

A mobile application built with Expo and React Native.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Expo Go](https://expo.dev/client) app on your device (for development)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Tramada-Ur/tsgc-library.git
cd tsgc-library
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npx expo start
```

Then scan the QR code with the Expo Go app on your phone, or press:
- `a` to open on Android emulator
- `i` to open on iOS simulator
- `w` to open in the browser

## Project Structure

```
tsgc-library/
├── app/                  # App screens and navigation
├── assets/               # Images, fonts, and other static files
├── components/           # Reusable UI components
├── constants/            # App-wide constants (colors, config, etc.)
├── hooks/                # Custom React hooks
├── app.json              # Expo configuration
└── package.json          # Dependencies and scripts
```

## Configuration

App settings are managed in `app.json`. Key fields:

```json
{
  "expo": {
    "name": "tsgc-library",
    "slug": "tsgc-library",
    "scheme": "tsgc-library"
  }
}
```

## Building for Production

```bash
# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

> Requires [EAS CLI](https://docs.expo.dev/build/introduction/) and an Expo account.

## Contributing

1. Fork the repository
2. Create a new branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

## License

This project is private and not licensed for public use.