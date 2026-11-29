import {NativeModules} from 'react-native';
import * as RNFS from '@dr.pogodin/react-native-fs';

type Folder = {path: string; uri: string; name: string};
type IOSFiles = {
  pickFolder(): Promise<Folder | null>;
  restoreAccess(path: string): Promise<string>;
  exportText(name: string, text: string): Promise<boolean>;
  shareFile(path: string): Promise<boolean>;
  writeText(path: string, text: string): Promise<void>;
};
export const iosFiles = (): IOSFiles => {
  if (!NativeModules.VegaIOS) throw new Error('The iOS native modules are missing. Install a native Vega build.');
  return NativeModules.VegaIOS as IOSFiles;
};
export const iosDownloadFolder = () => ({type: 'path' as const, path: `${RNFS.DocumentDirectoryPath}/Downloads`, label: 'On My iPhone / Vega / Downloads'});
