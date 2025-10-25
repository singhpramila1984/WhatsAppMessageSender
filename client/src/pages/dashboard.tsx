import { ProtectedRoute } from '@/components/protected-route';
import { GoogleSheetConnection } from '@/components/google-sheet-connection';
import { BotConfiguration } from '@/components/bot-configuration';
import { BotExecution } from '@/components/bot-execution';

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your WhatsApp messaging automation
          </p>
        </div>

        <div className="space-y-6">
          <GoogleSheetConnection />
          <BotConfiguration />
          <BotExecution />
        </div>
      </div>
    </ProtectedRoute>
  );
}
