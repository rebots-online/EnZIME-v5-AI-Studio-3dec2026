/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppShell } from './components/AppShell';
import { Modals } from './components/Modals';
import { EnzimeProvider, useEnzime } from './context/EnzimeContext';
import { DynDonScreen } from './screens/DynDonScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { ReaderScreen } from './screens/ReaderScreen';
import {
  HelpScreen,
  NotesScreen,
  PreferencesScreen,
  ResearchScreen,
} from './screens/SecondaryScreens';

const ScreenRouter: React.FC = () => {
  const { route } = useEnzime();

  switch (route) {
    case 'X01':
      return <HomeScreen />;
    case 'R01':
      return <LibraryScreen />;
    case 'R05':
      return <ReaderScreen />;
    case 'D01':
      return <DynDonScreen />;
    case 'R06':
      return <NotesScreen />;
    case 'O01':
      return <ResearchScreen />;
    case 'S01':
      return <PreferencesScreen />;
    case 'S03':
      return <HelpScreen />;
    default:
      return <HomeScreen />;
  }
};

export default function App() {
  return (
    <EnzimeProvider>
      <AppShell>
        <ScreenRouter />
      </AppShell>
      <Modals />
    </EnzimeProvider>
  );
}
