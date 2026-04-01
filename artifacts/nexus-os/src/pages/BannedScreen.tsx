import { Ban } from 'lucide-react';

interface BannedScreenProps {
  reason: string;
}

export function BannedScreen({ reason }: BannedScreenProps) {
  return (
    <div className="fixed inset-0 z-[9996] flex items-center justify-center bg-black">
      <div className="text-center max-w-md mx-4">
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center">
            <Ban size={48} className="text-red-500" />
          </div>
        </div>
        <h1 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Orbitron' }}>Banned from NexusOS</h1>
        <p className="text-gray-400 text-sm mb-4">
          You were banned from NexusOS. Reason: "<span className="text-red-400">{reason}</span>".
        </p>
        <p className="text-gray-500 text-sm">
          Please refrain from malicious behavior on NexusOS. You can appeal this by messaging{' '}
          <span className="text-blue-400">@afterlight_dev</span> on Discord.
        </p>
      </div>
    </div>
  );
}
