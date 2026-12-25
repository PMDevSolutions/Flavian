/**
 * Single source of truth for IPC channel names, imported by preload, main and
 * (indirectly) renderer. Request/response channels pair with ipcMain.handle /
 * ipcRenderer.invoke; `taskEvent` is a main → renderer push (webContents.send).
 */
export const IPC = {
  // request / response
  projectGet: 'flavian:project:get',
  projectSelect: 'flavian:project:select',
  dialogDirectory: 'flavian:dialog:directory',
  dialogFile: 'flavian:dialog:file',
  prereqRun: 'flavian:prereq:run',
  prereqResult: 'flavian:prereq:result',
  initRun: 'flavian:init:run',
  initResult: 'flavian:init:result',
  stepRun: 'flavian:step:run',
  dockerRun: 'flavian:docker:run',
  dockerStatus: 'flavian:docker:status',
  listThemes: 'flavian:project:themes',
  siteRun: 'flavian:site:run',
  siteStatus: 'flavian:site:status',
  listPlans: 'flavian:project:plans',
  pipelineRun: 'flavian:pipeline:run',
  pipelineResult: 'flavian:pipeline:result',
  qaArtifacts: 'flavian:qa:artifacts',
  qaImage: 'flavian:qa:image',
  qaText: 'flavian:qa:text',
  openExternal: 'flavian:shell:open-external',
  openPath: 'flavian:shell:open-path',
  taskSnapshot: 'flavian:task:snapshot',
  taskCancel: 'flavian:task:cancel',
  // main → renderer push
  taskEvent: 'flavian:task:event',
} as const;

export type IpcChannel = (typeof IPC)[keyof typeof IPC];
