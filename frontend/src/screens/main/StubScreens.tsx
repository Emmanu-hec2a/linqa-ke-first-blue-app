import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft } from 'lucide-react-native';
import { Screen, AppHeader, AppText, IconButton } from '../../components';
import { Colors } from '../../constants';

function StubScreen({ title, subtitle }: { title: string; subtitle?: string }) {
  const navigation = useNavigation<any>();
  return (
    <Screen>
      <AppHeader
        title={title}
        subtitle={subtitle ?? 'Coming soon'}
        left={
          <IconButton
            icon={ChevronLeft}
            color={Colors.muted}
            onPress={() => navigation.goBack()}
          />
        }
      />
      <View style={styles.center}>
        <AppText variant="muted">{title} screen</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

export function CameraScreen() {
  return <StubScreen title="Camera" />;
}

export function StoryCameraScreen() {
  return <StubScreen title="Story Camera" />;
}

export function TwoStepVerificationScreen() {
  return <StubScreen title="Two-step verification" subtitle="Account PIN protection" />;
}

export function ChangeNumberScreen() {
  return <StubScreen title="Change number" subtitle="Update your phone number" />;
}
