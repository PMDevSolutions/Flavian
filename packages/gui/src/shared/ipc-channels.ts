/**
 * Single source of truth for IPC channel names, imported by preload, main and
 * (indirectly) renderer. Request/response channels pair with ipcMain.handle /
 * ipcRenderer.invoke; `taskEvent` is a main → renderer push (webContents.send).
 */
export const IPC = {
  // request / response
  projectGet: 'gui:project:get',
  projectSelect: 'gui:project:select',
  dialogDirectory: 'gui:dialog:directory',
  dialogFile: 'gui:dialog:file',
  prereqRun: 'gui:prereq:run',
  prereqResult: 'gui:prereq:result',
  initRun: 'gui:init:run',
  initResult: 'gui:init:result',
  stepRun: 'gui:step:run',
  dockerRun: 'gui:docker:run',
  dockerStatus: 'gui:docker:status',
  listThemes: 'gui:project:themes',
  siteRun: 'gui:site:run',
  siteStatus: 'gui:site:status',
  listPlans: 'gui:project:plans',
  pipelineRun: 'gui:pipeline:run',
  pipelineResult: 'gui:pipeline:result',
  qaArtifacts: 'gui:qa:artifacts',
  qaImage: 'gui:qa:image',
  qaText: 'gui:qa:text',
  openExternal: 'gui:shell:open-external',
  openPath: 'gui:shell:open-path',
  taskSnapshot: 'gui:task:snapshot',
  taskCancel: 'gui:task:cancel',
  // main → renderer push
  taskEvent: 'gui:task:event',
} as const;

export type IpcChannel = (typeof IPC)[keyof typeof IPC];
