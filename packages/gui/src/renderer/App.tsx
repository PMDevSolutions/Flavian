import { useCallback, useEffect, useState } from 'react';
import { activeManifest, type ScreenId } from '../shared/product';
import type { ProjectRef } from '../shared/types/project';
import { bridge } from './api/bridge';
import { ProjectGate } from './components/ProjectGate';
import { SCREEN_PANELS } from './screen-panels';

// The shell is generic: the brand and the nav come from the active manifest, not
// from hard-coded Flavian specifics, and SCREEN_PANELS maps each screen id to its panel.
type View = ScreenId;

const VIEWS: { id: View; label: string }[] = activeManifest.screens.map((s) => ({
  id: s.id,
  label: s.navLabel,
}));

export function App() {
  const [project, setProject] = useState<ProjectRef | null>(null);
  const [view, setView] = useState<View>(VIEWS[0]?.id ?? 'prereq');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bridge()
      .getProject()
      .then(setProject)
      .catch(() => setProject(null))
      .finally(() => setLoading(false));
  }, []);

  const chooseProject = useCallback(() => {
    bridge()
      .selectProject()
      .then((ref) => setProject(ref))
      .catch(() => {});
  }, []);

  if (loading) {
    return <div className="app-loading">Loading…</div>;
  }

  const valid = project?.valid ?? false;
  const projectName =
    valid && project ? (project.root.split(/[\\/]/).pop() ?? project.root) : null;

  const Panel = SCREEN_PANELS[view];

  return (
    <div className="app">
      <nav className="sidebar">
        <div className="brand">{activeManifest.displayName}</div>
        <ul className="nav">
          {VIEWS.map((v) => (
            <li
              key={v.id}
              className={`nav-item${view === v.id ? ' active' : ''}${valid ? '' : ' disabled'}`}
              onClick={() => valid && setView(v.id)}
            >
              {v.label}
            </li>
          ))}
        </ul>
        <div className="project-info">
          {valid && project ? (
            <>
              <span title={project.root}>Project: {projectName}</span>
              <button type="button" className="link-btn" onClick={chooseProject}>
                Change…
              </button>
            </>
          ) : (
            <button type="button" className="link-btn" onClick={chooseProject}>
              Choose project…
            </button>
          )}
        </div>
      </nav>
      <main className="content" key={project?.root ?? 'none'}>
        {!valid ? (
          <ProjectGate
            productName={activeManifest.displayName}
            reason={project?.reason}
            onChoose={chooseProject}
          />
        ) : (
          <Panel />
        )}
      </main>
    </div>
  );
}
