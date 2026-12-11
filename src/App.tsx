import { useCallback, useEffect, useState } from 'react';
import type { AnalyzeResult } from '../shared/types';
import { Header, type StepId } from './components/Header';
import { PasteScreen } from './components/PasteScreen';
import { Workspace, type TabId } from './workspace/Workspace';

const STEP_FOR_TAB: Record<TabId, StepId> = { review: 'review', brief: 'edit', questions: 'ask' };

type AppState =
  | { view: 'paste'; original: string; result: null }
  | { view: 'workspace'; original: string; result: AnalyzeResult };

export function App() {
  const [state, setState] = useState<AppState>({ view: 'paste', original: '', result: null });
  const [tab, setTab] = useState<TabId>('review');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.view]);

  const handleReady = useCallback((original: string, result: AnalyzeResult) => {
    setTab('review');
    setState({ view: 'workspace', original, result });
  }, []);

  const handleStartOver = useCallback(() => {
    setState({ view: 'paste', original: '', result: null });
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header
        current={state.view === 'paste' ? 'paste' : STEP_FOR_TAB[tab]}
        onHome={state.view === 'workspace' ? handleStartOver : undefined}
      />
      {state.view === 'workspace' ? (
        <div id="main" tabIndex={-1}>
          <Workspace
            original={state.original}
            result={state.result}
            onStartOver={handleStartOver}
            onTabChange={setTab}
          />
        </div>
      ) : (
        <PasteScreen initialText={state.original} onReady={handleReady} />
      )}
    </>
  );
}
