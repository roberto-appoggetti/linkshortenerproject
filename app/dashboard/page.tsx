import { auth } from '@clerk/nextjs/server';
import { Link2Icon } from 'lucide-react';
import type { Metadata } from 'next';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getLinksByUserId } from '@/data/links';
import { CopyLinkButton } from './copy-link-button';
import { DeleteLinkDialog } from './delete-link-dialog';
import { LinkFormDialog } from './link-form-dialog';

export const metadata: Metadata = {
  title: 'Dashboard | Link Shortener',
};

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Your links</h1>
          <p className="text-muted-foreground">
            Create, edit and delete your short links.
          </p>
        </div>
        {links.length > 0 ? <LinkFormDialog /> : null}
      </div>

      {links.length === 0 ? (
        <Card>
          <CardContent>
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Link2Icon />
                </EmptyMedia>
                <EmptyTitle>No links yet</EmptyTitle>
                <EmptyDescription>
                  Create your first short link to start sharing and tracking it.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <LinkFormDialog />
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All links</CardTitle>
            <CardDescription>
              {links.length} {links.length === 1 ? 'link' : 'links'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Short link</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">/{link.shortCode}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      <a
                        href={link.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground hover:underline"
                        title={link.originalUrl}
                      >
                        {link.originalUrl}
                      </a>
                    </TableCell>
                    <TableCell className="text-right">{link.clickCount}</TableCell>
                    <TableCell>{dateFormatter.format(link.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <CopyLinkButton shortCode={link.shortCode} />
                        <LinkFormDialog
                          link={{
                            id: link.id,
                            originalUrl: link.originalUrl,
                            shortCode: link.shortCode,
                          }}
                        />
                        <DeleteLinkDialog id={link.id} shortCode={link.shortCode} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
