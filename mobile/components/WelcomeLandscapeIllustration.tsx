import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Rect, Circle, Path } from 'react-native-svg';

export function WelcomeLandscapeIllustration() {
  return (
    <View style={styles.container}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 440"
        preserveAspectRatio="xMidYMid slice"
      >
        <Rect width="390" height="440" fill="#1B4D3E" />
        
        {/* Sol */}
        <Circle cx="288.6" cy="192.8" r="51" fill="#D9A441" opacity={0.16} />
        <Circle cx="288.6" cy="192.8" r="30" fill="#D9A441" />

        {/* Cordillera lejana */}
        <Path
          d="M 0 358.4 C 31.2 293.6 62.4 236 105.3 257.6 C 144.3 279.2 159.9 200 206.7 185.6 C 253.5 171.2 276.9 236 315.9 250.4 C 347.1 261.2 370.5 236 390 228.8 L 390 372.8 L 0 372.8 Z"
          fill="#2F6F5B"
        />

        {/* Cordillera media */}
        <Path
          d="M 0 380 C 46.8 315.2 93.6 293.6 136.5 318.8 C 183.3 344 222.3 272 269.1 286.4 C 315.9 300.8 354.9 329.6 390 308 L 390 380 L 0 380 Z"
          fill="#25604D"
        />

        {/* Mar */}
        <Rect x="0" y="351.2" width="390" height="101.8" fill="#0E7C90" />

        {/* Cabo */}
        <Path
          d="M 0 300.8 C 27.3 290 62.4 308 97.5 333.2 C 113.1 344 124.8 351.2 132.6 354.8 L 0 354.8 Z"
          fill="#143F36"
        />

        {/* Reflejos de sol en el mar */}
        <Rect x="257.4" y="365.6" width="62.4" height="3" rx="1.5" fill="#D9A441" opacity={0.55} />
        <Rect x="274.95" y="385.4" width="42.9" height="3" rx="1.5" fill="#D9A441" opacity={0.47} />
        <Rect x="245.7" y="405.2" width="78" height="3" rx="1.5" fill="#D9A441" opacity={0.39} />
        <Rect x="280.8" y="425" width="27.3" height="3" rx="1.5" fill="#D9A441" opacity={0.31} />

        {/* Olas */}
        <Path d="M195,380 q7.8,-6.48 15.6,0 t15.6,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.4} />
        <Path d="M117,416 q9.75,-6.48 19.5,0 t19.5,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.4} />
        <Path d="M273,401.6 q7.8,-6.48 15.6,0 t15.6,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.4} />
        <Path d="M23.4,430.4 q8.78,-6.48 17.55,0 t17.55,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.4} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});

export default WelcomeLandscapeIllustration;
