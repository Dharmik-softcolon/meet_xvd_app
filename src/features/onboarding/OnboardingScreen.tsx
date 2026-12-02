import React from 'react';
import type { StackNavigationProp } from '@react-navigation/stack';
import AdOnboardingScreen from './AdOnboardingScreen';

interface Props {
  navigation: StackNavigationProp<any>;
  route?: any;
}

const OnboardingScreen = ({ navigation, route }: Props) => {
  return <AdOnboardingScreen navigation={navigation} route={route} />;
};

export default OnboardingScreen;
