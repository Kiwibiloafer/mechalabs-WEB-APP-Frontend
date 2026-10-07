import type { Command, CommandStatus } from "@/types/telemetry.types";
import { CommandStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui/States";

interface CommandHistoryProps {
  commands: Command[];
  total: number;
  page: number;
  pageSize: number;
  filterStatus: CommandStatus | "";
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onFilterChange: (status: CommandStatus | "") => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

const ALL_STATUSES: CommandStatus[] = ["PENDING", "SENT", "SUCCESS", "FAILED", "TIMEOUT"];

export function CommandHistory({
  commands,
  total,
  page,
  pageSize,
  filterStatus,
  isLoading,
  isFetching,
  isError,
  onFilterChange,
  onPageChange,
  onRetry,
}: CommandHistoryProps) {
  const totalPages = Math.ceil(total / pageSize);

  return (
    <Card shadow="md" padding="md">
      <Card.Header>
        <Card.Title>
          Command History
          {isFetching && (
            <span className="ml-2 text-[10px] font-mono text-[#909090] animate-pulse">
              ↻ refreshing
            </span>
          )}
        </Card.Title>

        {/* Status filter */}
        <select
          value={filterStatus}
          onChange={(e) => onFilterChange(e.target.value as CommandStatus | "")}
          className="text-xs font-bold border-2 border-black px-2 py-1 bg-white focus:outline-none focus:ring-3 focus:ring-[#f5c400]"
          id="command-status-filter"
        >
          <option value="">All Status</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Card.Header>

      <Card.Body>
        {isLoading && <LoadingState message="Loading commands..." />}

        {isError && (
          <ErrorState
            title="Failed to load commands"
            onRetry={onRetry}
          />
        )}

        {!isLoading && commands.length === 0 && (
          <EmptyState
            title="No commands yet"
            description="Send your first command using the form."
          />
        )}

        {!isLoading && commands.length > 0 && (
          <div className="space-y-2">
            {commands.map((cmd) => (
              <div
                key={cmd.id}
                className="flex items-center justify-between border-2 border-[#ececec] px-4 py-3 hover:border-black transition-all group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <code className="text-xs font-mono font-bold text-black">
                      {cmd.datastream?.key ?? cmd.datastreamId.slice(0, 8)}
                    </code>
                    {cmd.datastream?.name && (
                      <span className="text-[10px] text-[#6b6b6b]">
                        {cmd.datastream.name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-sm font-bold text-black font-mono bg-[#f5c400] px-2 py-0.5">
                      {cmd.value}
                    </span>
                    <span className="text-[10px] font-mono text-[#909090]">
                      {new Date(cmd.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 ml-4">
                  <CommandStatusBadge status={cmd.status} />
                  {cmd.ackedAt && (
                    <span className="text-[9px] font-mono text-[#909090]">
                      acked {new Date(cmd.ackedAt).toLocaleTimeString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t-2 border-[#ececec]">
            <p className="text-[10px] font-mono text-[#6b6b6b]">
              Page {page + 1} / {totalPages} — {total} total
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page === 0}
                onClick={() => onPageChange(page - 1)}
              >
                ← Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => onPageChange(page + 1)}
              >
                Next →
              </Button>
            </div>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}
