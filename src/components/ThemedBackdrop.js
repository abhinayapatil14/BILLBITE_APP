import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../assets';

function ThemedBackdrop({ children, style }) {
  return (
    <View style={[styles.container, style]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={styles.verticalGrid}>
          {Array.from({ length: 8 }, (_, index) => (
            <View key={`column-${index}`} style={styles.verticalGridLine} />
          ))}
        </View>
        <View style={styles.horizontalGrid}>
          {Array.from({ length: 9 }, (_, index) => (
            <View key={`row-${index}`} style={styles.horizontalGridLine} />
          ))}
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    overflow: 'hidden',
  },
  verticalGrid: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  horizontalGrid: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'column',
    justifyContent: 'space-evenly',
  },
  verticalGridLine: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    height: '100%',
    width: 1,
  },
  horizontalGridLine: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    height: 1,
    width: '100%',
  },
});

export default ThemedBackdrop;
