import React, { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { Loader2, PowerOff } from 'lucide-react';
import { getConnectionState, onConnectionChange } from '../lib/connection';

/** Covers the app while its server is away. The page underneath stays as it is, with everything that was typed. */
export const ConnectionNotice: React.FC = () => {
  const state = useSyncExternalStore(onConnectionChange, getConnectionState);
  const ref = useRef<HTMLDialogElement>(null);
  const open = state !== 'connected';

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [open]);

  if (!open) return null;
  const stopped = state === 'stopped';
  const Icon = stopped ? PowerOff : Loader2;
  return (
    <dialog
      ref={ref}
      aria-labelledby="connection-title"
      onCancel={(e) => e.preventDefault()}
      onClose={() => {
        // Browsers close a dialog on the second Escape whatever the page says
        if (ref.current && !ref.current.open) ref.current.showModal();
      }}
      className="m-auto max-w-sm p-6 rounded-xl bg-[#0b1120] border border-slate-700 text-slate-100 text-center backdrop:bg-black/70"
    >
      <div role="status" className="space-y-3">
        <Icon aria-hidden="true" className={`w-6 h-6 mx-auto text-cyan-400 ${stopped ? '' : 'animate-spin'}`} />
        <h2 id="connection-title" className="font-semibold">
          {stopped ? 'DevLaunch is closed' : 'Reconnecting to DevLaunch…'}
        </h2>
        <p className="text-sm text-slate-300">
          {stopped
            ? 'Close this window and open DevLaunch from its Desktop shortcut. Your saved data is safe.'
            : 'This takes a few seconds. You do not need to do anything.'}
        </p>
      </div>
    </dialog>
  );
};
