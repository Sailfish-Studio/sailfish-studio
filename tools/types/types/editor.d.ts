// Type definitions for scratch-gui redux state and events
// Project: https://github.com/LLK/scratch-gui

/// <reference path="./react.d.ts" />
/// <reference path="./immutable.d.ts" />
/// <reference path="./paint.ts" />
/// <reference path="./vm.d.ts" />

declare namespace ScratchGUI {
  interface ReduxState extends ScratchPaint.ReduxState {
    scratchGui: ScratchGUIState;
    locales: LocaleState;
    session: SessionState;
  }
  type ReduxEvent = ScratchGUIEvent | LocaleEvent | ScratchPaint.ReduxEvent;

  const enum AlertType {
    Standard = 'STANDARD',
    Extension = 'EXTENSION',
    Inline = 'INLINE'
  }

  const enum AlertLevel {
    Success = 'success',
    Info = 'info',
    Warning = 'warn'
  }

  const enum Alert {
    CreateSuccess = 'createSuccess',
    CreateCopySuccess = 'createCopySuccess',
    CreateRemixSuccess = 'createRemixSuccess',
    Creating = 'creating',
    CreatingCopy = 'creatingCopy',
    CreatingRemix = 'creatingRemix',
    CreatingError = 'creatingError',
    SavingError = 'savingError',
    SaveSuccess = 'saveSuccess',
    Saving = 'saving',
    CloudInfo = 'cloudInfo',
    ImportingAsset = 'importingAsset'
  }

  // Not going to bother listing all of the IDs here.
  type Deck = string;

  const enum DragType {
    Costume = 'COSTUME',
    Sound = 'SOUND',
    Sprite = 'SPRITE'
  }

  type DragPayload = VM.Costume | VM.Sound;

  const enum StageDisplaySize {
    Large = 'large',
    Small = 'small',
    LargeConstrained = 'largeConstrained'
  }

  const enum Menu {
    About = 'aboutMenu',
    Account = 'accountMenu',
    File = 'fileMenu',
    Edit = 'editMenu',
    Language = 'languageMenu',
    Login = 'loginMenu'
  }

  const enum Modal {
    BackdropLibrary = 'backdropLibrary',
    CostumeLibrary = 'costumeLibrary',
    ExtensionLibrary = 'extensionLibrary',
    LoadingProject = 'loadingProject',
    Telemetry = 'telemetryModal',
    SoundLibrary = 'soundLibrary',
    SpriteLibrary = 'spriteLibrary',
    SoundRecorder = 'soundRecorder',
    Connection = 'connectionModal',
    TipsLibrary = 'tipsLibrary'
  }

  type ProjectData = string | Uint8Array;

  const enum LoadingState {
    NotLoaded = 'NOT_LOADED',
    Error = 'ERROR',
    AutoUpdating = 'AUTO_UPDATING',
    CreatingCopy = 'CREATING_COPY',
    CreatingNew = 'CREATING_NEW',
    FetchingNewDefault = 'FETCHING_NEW_DEFAULT',
    FetchingWithID= 'FETCHING_WITH_ID',
    LoadingVMFIleUpload = 'LOADING_VM_FILE_UPLOAD',
    LoadingVMNewDefault = 'LOADING_VM_NEW_DEFAULT',
    LoadingVMWithID = 'LOADING_VM_WITH_ID',
    ManualUpdating = 'MANUAL_UPDATING',
    Remixing = 'REMIXING',
    ShowingWithID = 'SHOWING_WITH_ID',
    ShowingWithoutID = 'SHOWING_WITHOUT_ID',
    UpdatingBeforeCopy = 'UPDATING_BEFORE_COPY',
    UpdatingBeforeNew = 'UPDATING_BEFORE_NEW'
  }

  const enum DeletedItemType {
    Costume = 'Costume',
    Sound = 'Sound',
    Sprite = 'Sprite'
  }

  const enum ActiveTabIndex {
    Blocks = 0,
    Costumes = 1,
    Sounds = 2
  }

  interface ScratchGUIState {
    alerts: {
      visible: boolean;
      alertsList: Array<{
        alertType: AlertType;
        level: AlertLevel;
        alertId?: Alert;
        extensionId?: string;
        content?: React.Element;
        message?: string;
        iconURL?: string;
        iconSpinner?: boolean;
        closeButton?: boolean;
        showReconnect?: boolean;
        showDownload?: boolean;
        showSaveNow?: boolean;
      }>;
    };

    assetDrag: {
      dragging: boolean;
      currentOffset: {
        x: number;
        y: number;
      } | null;
      img: string | null;
      index?: number;
      dragType?: DragType;
      payload?: DragPayload;
    };

    blockDrag: boolean;

    cards: {
      visible: boolean;
      content: Record<Deck, unknown>;
      activeDeckId: Deck | null;
      step: number;
      x: number;
      y: number;
      expanded: boolean;
      dragging: boolean;
    };

    colorPicker: {
      active: boolean;
      callback(color: string): void;
    };

    connectionModal: {
      extensionId: string | null;
    };

    customProcedures: {
      active: boolean;
      mutator: Element | null;
      callback: ((mutation: Element) => void) | null;
    };

    editorTab: {
      activeTabIndex: ActiveTabIndex;
    };

    mode: {
      showBranding: boolean;
      isFullScreen: boolean;
      isPlayerOnly: boolean;
      hasEverEnteredEditor: boolean;
    };

    hoveredTarget: {
      sprite: string | null;
      receivedBlocks: boolean;
    };

    stageSize: {
      /**
       * Will only be large or small. Large constrained is determined elsewhere.
       */
      stageSize: StageDisplaySize;
    };

    menus: Record<Menu, boolean>;

    micIndicator: boolean;

    modals: Record<Modal, boolean>;

    monitors: OrderedMap;

    monitorLayout: {
      monitors: Record<string, {
        upperStart: {
          x: number;
          y: number;
        };
        lowerEnd: {
          x: number;
          y: number;
        };
      }>;
      savedMonitorPositions: Record<string, {
        x: number;
        y: number
      }>;
    };

    projectChanged: boolean;

    projectState: {
      error: null | unknown;
      projectData: ProjectData | null;
      projectId: string;
      loadingState: LoadingState;
    };

    projectTitle: string;

    fontsLoaded: boolean;

    restoreDeletion: {
      restoreFun: null | (() => void);
      deletedItem: DeletedItemType | '';
    };

    targets: {
      sprites: Record<string, VM.RenderedTarget & {
        order: number;
      }>;
      stage: VM.RenderedTarget | {};
      editingTarget?: string | null;
      highlightedTargetId: string | null;
      highlightedTargetTime: number | null;
    };

    timeout: {
      autoSaveTimeoutId: number | null;
    };

    toolbox: {
      toolboxXML: string;
    };

    vm: VM;

    vmStatus: {
      running: boolean;
      started: boolean;
      turbo: boolean;
    };

    workspaceMetrics: {
      targets: Record<string, {
        scale: number;
        scrollX: number;
        scrollY: number;
      }>;
    };
  }

  type ScratchGUIEvent =
    {
      type: '@sailfish/editor/alerts/SHOW_ALERT';
      alertId: string;
    } |
    {
      type: '@sailfish/editor/alerts/SHOW_EXTENSION_ALERT';
      data: {
        message: string;
        extensionId: string;
      }
    } |
    {
      type: '@sailfish/editor/alerts/CLOSE_ALERT';
      index: number;
    } |
    {
      type: '@sailfish/editor/alerts/CLOSE_ALERT_WITH_ID';
      alertId: string;
    } |
    {
      type: '@sailfish/editor/alerts/CLOSE_ALERTS_WITH_ID';
      alertId: string;
    } |
    {
      type: '@sailfish/editor/asset-drag/DRAG_UPDATE';
      state: Partial<ScratchGUIState['assetDrag']>;
    } |
    {
      type: '@sailfish/editor/block-drag/BLOCK_DRAG_UPDATE';
      areBlocksOverGui: boolean;
    } |
    {
      type: '@sailfish/editor/cards/CLOSE_CARDS';
    } |
    {
      type: '@sailfish/editor/cards/SHRINK_EXPAND_CARDS';
    } |
    {
      type: '@sailfish/editor/cards/VIEW_CARDS';
    } |
    {
      type: '@sailfish/editor/cards/ACTIVATE_DECK';
      activeDeckId: Deck;
    } |
    {
      type: '@sailfish/editor/cards/NEXT_STEP';
    } |
    {
      type: '@sailfish/editor/cards/PREV_STEP';
    } |
    {
      type: '@sailfish/editor/cards/DRAG_CARD';
      x: number;
      y: number;
    } |
    {
      type: '@sailfish/editor/cards/START_DRAG';
    } |
    {
      type: '@sailfish/editor/cards/END_DRAG';
    } |
    {
      type: '@sailfish/editor/color-picker/ACTIVATE_COLOR_PICKER';
      callback: ScratchGUIState['colorPicker']['callback'];
    } |
    {
      type: '@sailfish/editor/color-picker/DEACTIVATE_COLOR_PICKER';
      color: string;
    } |
    {
      type: '@sailfish/editor/color-picker/SET_CALLBACK';
      callback: ScratchGUIState['colorPicker']['callback'];
    } |
    {
      type: '@sailfish/editor/connection-modal/setId';
      extensionId: string | null;
    } |
    {
      type: '@sailfish/editor/custom-procedures/ACTIVATE_CUSTOM_PROCEDURES';
      mutator: Element;
      callback(mutation: Element): void;
    } |
    {
      type: '@sailfish/editor/custom-procedures/DEACTIVATE_CUSTOM_PROCEDURES';
      mutator: Element | null;
    } |
    {
      // Technically exists but unused by scratch-gui
      type: '@sailfish/editor/custom-procedures/SET_CALLBACK';
      callback(mutation: Element): void;
    } |
    {
      type: '@sailfish/editor/navigation/ACTIVATE_TAB';
      activeTabIndex: ActiveTabIndex;
    } |
    {
      type: 'fontsLoaded/SET_FONTS_LOADED';
      loaded: boolean;
    } |
    {
      type: '@sailfish/editor/hovered-target/SET_HOVERED_SPRITE';
      spriteId: string | null;
    } |
    {
      type: '@sailfish/editor/hovered-target/SET_RECEIVED_BLOCKS';
      receivedBlocks: boolean;
    } |
    {
      type: '@sailfish/editor/menus/OPEN_MENU';
      menu: Menu;
    } |
    {
      type: '@sailfish/editor/menus/CLOSE_MENU';
      menu: Menu;
    } |
    {
      type: '@sailfish/editor/mic-indicator/UPDATE';
      visible: boolean;
    } |
    {
      type: '@sailfish/editor/modals/OPEN_MODAL';
      modal: Modal;
    } |
    {
      type: '@sailfish/editor/modals/CLOSE_MODAL';
      modal: Modal;
    } |
    {
      type: '@sailfish/editor/mode/SET_FULL_SCREEN';
      isFullScreen: boolean;
    } |
    {
      type: '@sailfish/editor/mode/SET_PLAYER';
      isPlayerOnly: boolean;
    } |
    {
      type: '@sailfish/editor/monitors/ADD_MONITOR_RECT';
      monitorId: string;
      upperStart: {
        x: number;
        y: number;
      };
      lowerEnd: {
        x: number;
        y: number;
      };
      savePosition: boolean;
    } |
    {
      type: '@sailfish/editor/monitors/MOVE_MONITOR_RECT';
      monitorId: string;
      newX: number;
      newY: number;
    } |
    {
      type: '@sailfish/editor/monitors/RESIZE_MONITOR_RECT';
      monitorId: string;
      newWidth: number;
      newHeight: number;
    } |
    {
      type: '@sailfish/editor/monitors/REMOVE_MONITOR_RECT';
      monitorId: string;
    } |
    {
      type: '@sailfish/editor/monitors/RESET_MONITOR_LAYOUT';
    } |
    {
      type: '@sailfish/editor/monitors/UPDATE_MONITORS';
      monitors: OrderedMap;
    } |
    {
      type: '@sailfish/editor/project-changed/SET_PROJECT_CHANGED';
      changed: boolean;
    } |
    {
      type: '@sailfish/editor/project-state/DONE_CREATING_COPY';
      projectId: string;
    } |
    {
      type: '@sailfish/editor/project-state/DONE_CREATING_NEW';
      projectId: string;
    } |
    {
      type: '@sailfish/editor/project-state/DONE_FETCHING_DEFAULT';
      projectData: ProjectData;
    } |
    {
      type: '@sailfish/editor/project-state/DONE_FETCHING_WITH_ID';
      projectData: ProjectData;
    } |
    {
      type: '@sailfish/editor/project-state/DONE_LOADING_VM_TO_SAVE';
    } |
    {
      type: '@sailfish/editor/project-state/DONE_LOADING_VM_WITH_ID';
    } |
    {
      type: '@sailfish/editor/project-state/DONE_LOADING_VM_WITHOUT_ID';
    } |
    {
      type: '@sailfish/editor/project-state/DONE_REMIXING';
      projectId: string;
    } |
    {
      type: '@sailfish/editor/project-state/DONE_UPDATING';
    } |
    {
      type: '@sailfish/editor/project-state/DONE_UPDATING_BEFORE_COPY';
    } |
    {
      type: '@sailfish/editor/project-state/DONE_UPDATING_BEFORE_NEW';
    } |
    {
      type: '@sailfish/editor/project-state/RETURN_TO_SHOWING';
    } |
    {
      type: '@sailfish/editor/project-state/SET_PROJECT_ID';
      projectId: string;
    } |
    {
      type: '@sailfish/editor/project-state/START_AUTO_UPDATING';
    } |
    {
      type: '@sailfish/editor/project-state/START_CREATING_NEW';
    } |
    {
      type: '@sailfish/editor/project-state/START_ERROR';
      error: unknown;
    } |
    {
      type: '@sailfish/editor/project-state/START_FETCHING_NEW';
    } |
    {
      type: '@sailfish/editor/project-state/START_LOADING_VM_FILE_UPLOAD';
    } |
    {
      type: '@sailfish/editor/project-state/START_MANUAL_UPDATING';
    } |
    {
      type: '@sailfish/editor/project-state/START_REMIXING';
    } |
    {
      type: '@sailfish/editor/project-state/START_UPDATING_BEFORE_CREATING_COPY';
    } |
    {
      type: '@sailfish/editor/project-state/START_UPDATING_BEFORE_CREATING_NEW';
    } |
    {
      type: 'projectTitle/SET_PROJECT_TITLE';
      title: string;
    } |
    {
      type: '@sailfish/editor/restore-deletion/RESTORE_UPDATE';
      state: ScratchGUIState['restoreDeletion']
    } |
    {
      type: '@sailfish/editor/StageSize/SET_STAGE_SIZE';
      /**
       * Should only be large or small.
       */
      stageSize: StageDisplaySize;
    } |
    {
      type: '@sailfish/editor/targets/UPDATE_TARGET_LIST';
      targets: VM.RenderedTarget[];
      editingTarget: string | null;
    } |
    {
      type: '@sailfish/editor/targets/HIGHLIGHT_TARGET';
      targetId: string;
      /**
       * Set to Date.now()
       */
      updateTime: number;
    } |
    {
      type: 'timeout/SET_AUTOSAVE_TIMEOUT_ID';
      id: number | null;
    } |
    {
      type: '@sailfish/editor/toolbox/UPDATE_TOOLBOX';
      toolboxXML: string;
    } |
    {
      type: '@sailfish/editor/vm-status/SET_RUNNING_STATE';
      running: boolean;
    } |
    {
      type: '@sailfish/editor/vm-status/SET_TURBO_STATE';
      turbo: boolean;
    } |
    {
      type: '@sailfish/editor/vm-status/SET_STARTED_STATE';
      started: boolean;
    } |
    {
      // Technically exists but unused by scratch-gui.
      // Probably doesn't work properly.
      type: '@sailfish/editor/vm/SET_VM';
      vm: VM;
    } |
    {
      type: '@sailfish/editor/workspace-metrics/UPDATE_METRICS';
      targetID: string;
      scrollX: number;
      scrollY: number;
      scale: number;
    };

  interface LocaleState {
    isRtl: boolean;
    locale: string;
    messages: Record<string, string>;
    messagesByLocale: Record<string, Record<string, string>>;
  }

  type LocaleEvent =
    {
      type: '@sailfish/editor/locales/UPDATE_LOCALES';
      messagesByLocale: LocaleState['messagesByLocale'];
    } |
    {
      type: '@sailfish/editor/locales/SELECT_LOCALE';
      locale: string;
    };

  interface SessionState {
    // TODO: Move to scratch-www?
    session?: {
      user?: {
        username?: string;
      };
    };
  }
}
