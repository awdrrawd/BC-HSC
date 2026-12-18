import js from '@eslint/js';
import globals from 'globals';

// Bondage Club runtime globals that HSC reads/hooks. Listed as read-only so the
// `no-undef` rule can catch genuinely missing cross-module imports of our own
// symbols (Rollup silently treats those as globals otherwise).
const bcGlobals = [
  'DrawCharacterName', 'ChatRoomMapViewDrawGrid', 'ChatRoomMapViewNameTags',
  'Player', 'ChatRoomCharacter', 'ChatRoomCharacterViewOffset', 'CurrentScreen',
  'TranslationLanguage', 'CharacterSetFacialExpression', 'CharacterNickname',
  'CharacterRefresh', 'CharacterLoadCanvas', 'ChatRoomCharacterUpdate', 'ChatRoomCharacterExpressionUpdate', 'MainCanvas', 'DrawButton', 'DrawText',
  'DrawTextFit', 'DrawingGetTextSize', 'DrawImage', 'DrawImageResize', 'DrawCharacter', 'DrawRect',
  'DrawEmptyRect', 'DrawCircle', 'DrawBackNextButton', 'MouseIn', 'MouseX', 'MouseY',
  'ServerSend', 'ServerAccountUpdate', 'ServerPlayerExtensionSettingsSync',
  'ChatRoomSendChat', 'ChatRoomSendChatMessage', 'ChatRoomSendEmote', 'ChatRoomSendLocal', 'ChatRoomCharacterViewDrawOverlay',
  'ChatRoomRun', 'ChatRoomLeave', 'ChatRoomHideElements', 'PreferenceRegisterExtensionSetting',
  'PreferenceExit', 'CommandCombine', 'CommandExecute', 'LZString', 'bcModSdk',
  'InformationSheetRun', 'InformationSheetClick', 'InformationSheetExit', 'InformationSheetUnload', 'ElementCreateInput',
  'ElementValue', 'ElementRemove', 'ElementPosition', 'GameVersion',
  'AssetGroup', 'Asset', 'InventoryGet', 'DialogFocusItem', 'TextGet',
  'ActivitySetArousal', 'AssetGroupGet', 'ChatRoomMessage', 'DrawTextWrap',
  'InformationSheetSelection', 'PreferenceSubscreenExtensionsOpen',
  'AssetGetActivity', 'ActivityRun', 'ActivityCanBeDone', 'DrawFlashScreen',
  'ChatRoomTargetMemberNumber',
  'CharacterAppearanceXOffset', 'CharacterAppearanceYOffset', 'ServerPlayerIsInChatRoom',
  'CanvasUpperOverflow', 'DrawImageEx', 'CurrentTime', 'CommonGetFont', 'CommonTime', 'CurrentModule',
  'CurrentCharacter', 'ChatRoomMapViewIsActive', 'ChatRoomHideIconState', 'CommonPhotoMode',
  'CommonSetScreen', 'TextLoad', 'InformationSheetMenuButton',
  'ServerIsLoggedIn', 'ActivityOrgasmStart',
  'ChatRoomGenerateChatRoomChatMessage', 'ChatRoomOwnerPresenceRule', 'SpeechTransformProcess', 'SpeechTransformSenderEffects',
];

export default [
  { ignores: ['src/expansion/BC_i18n.js', 'dist/**', 'public/**', 'node_modules/**', 'legacy/**', 'loader.user.js', 'loader.local.user.js', 'scripts/**'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...Object.fromEntries(bcGlobals.map(g => [g, 'readonly'])),
        __HSC_VERSION__: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['warn', { args: 'none', varsIgnorePattern: '^_' }],
      'no-empty': 'off',
      'no-cond-assign': 'off',
    },
  },
  {
    // 字庫資料檔（一國一檔）：執行期 fetch 後 new Function 執行的 IIFE，非 ES module。
    files: ['Translation/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser },
    },
  },
  {
    // 建置設定檔跑在 Node（URL / process 等 Node 全域）。
    files: ['*.config.js'],
    languageOptions: { globals: { ...globals.node } },
  },
];
