import React, {forwardRef, useEffect, useImperativeHandle, useRef} from 'react';
import {DeviceEventEmitter, findNodeHandle, NativeModules, requireNativeComponent, View, type NativeSyntheticEvent} from 'react-native';
import Video, {type VideoRef} from 'react-native-video';
import {Toast} from '../../platform/feedback';

type Props = React.ComponentProps<typeof Video>;
type Event = {event: string; payload: any};
const Surface = requireNativeComponent<any>('VegaNativeVideo');

// Preserve FairPlay and bundled numeric assets on react-native-video. All other media
// goes through the native container-aware engine; it keeps Apple's HDR pipeline.
const AetherVideo = forwardRef<VideoRef, Props>((props, forwardedRef) => {
  const view = useRef<View>(null);
  const time = useRef(0);
  const source = typeof props.source === 'object' ? props.source : undefined;
  const uri = (source as any)?.uri;
  const command = (action: string, value = 0) => {
    const tag = findNodeHandle(view.current);
    if (tag != null) NativeModules.VegaNativeVideoManager.command(tag, action, value);
  };
  useEffect(() => {
    time.current = 0;
    DeviceEventEmitter.emit('VegaIOSPlaybackInfo', {uri, cleared: true});
    return () => { DeviceEventEmitter.emit('VegaIOSPlaybackInfo', {uri, cleared: true}); };
  }, [uri]);
  useImperativeHandle(forwardedRef, () => ({
    seek: (seconds: number) => command('seek', seconds),
    pause: () => command('pause'), resume: () => command('resume'),
    setVolume: (value: number) => command('volume', value),
    getCurrentPosition: async () => time.current,
    enterPictureInPicture: () => command('pip'),
    exitPictureInPicture: () => command('exitPip'),
    restoreUserInterfaceForPictureInPictureStopCompleted: () => {},
  } as unknown as VideoRef));
  const onEvent = ({nativeEvent: {event, payload}}: NativeSyntheticEvent<Event>) => {
    if (event === 'progress') time.current = payload.currentTime;
    if (event === 'info') {
      DeviceEventEmitter.emit('VegaIOSPlaybackInfo', {uri, ...payload});
      console.info('[iOSPlayback]', payload);
      return;
    }
    if (event === 'notice') { Toast.show(payload.message, Toast.LONG); return; }
    const callback = ({loadStart: props.onLoadStart, load: props.onLoad,
      progress: props.onProgress, buffer: props.onBuffer, error: props.onError,
      seek: props.onSeek, end: props.onEnd, audioTracks: props.onAudioTracks,
      textTracks: props.onTextTracks, pip: props.onPictureInPictureStatusChanged} as Record<string, any>)[event];
    if (event === 'error') console.error('[iOSPlayback] Native error', payload);
    callback?.(payload);
  };
  return <Surface ref={view} style={props.style} source={source}
    paused={props.paused ?? false} muted={props.muted ?? false} volume={props.volume ?? 1}
    rate={props.rate ?? 1} resizeMode={props.resizeMode ?? 'contain'}
    selectedAudioTrack={props.selectedAudioTrack ?? {type: 'system'}}
    selectedTextTrack={props.selectedTextTrack ?? {type: 'disabled'}}
    subtitleDelayMs={(props as any).subtitleDelayMs ?? 0} audioDelayMs={(props as any).audioDelayMs ?? 0}
    onVegaEvent={onEvent} />;
});
const NativeVideo = forwardRef<VideoRef, Props>((props, ref) => {
  const source = props.source as any;
  return typeof source === 'number' || source?.drm || (props as any).drm
    ? <Video {...props} ref={ref} /> : <AetherVideo {...props} ref={ref} />;
});
NativeVideo.displayName = 'NativeVideo';
AetherVideo.displayName = 'AetherVideo';
export default NativeVideo;
