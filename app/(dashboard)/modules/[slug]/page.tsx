'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Workflow } from 'lucide-react';
import { MODULE_BLUEPRINTS } from '@/lib/navigation';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';

export default function ModuleBlueprintPage() {
  const params = useParams<{ slug: string }>();
  const blueprint = MODULE_BLUEPRINTS[params.slug];

  if (!blueprint) {
    return <EmptyState title="Module not found" description="Choose a module from the sidebar." />;
  }

  return (
    <div className="space-y-6 page-animate">
      <PageHeader
        title={blueprint.title}
        description={blueprint.description}
        actions={
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border-[0.5px] border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to overview
          </Link>
        }
      >
        <div className="mt-3">
          <Badge variant="amber">Blueprint · ready to implement</Badge>
        </div>
      </PageHeader>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Planned capabilities</CardTitle>
            <CardDescription>What this module will deliver.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {blueprint.capabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2.5 text-[13px] text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                  {cap}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workflow / states</CardTitle>
            <CardDescription>Enforced transitions for this module.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-2">
              {blueprint.workflow.map((step, index) => (
                <div key={`${step}-${index}`} className="flex items-center gap-2">
                  <Badge variant={index === blueprint.workflow.length - 1 ? 'green' : 'brand'}>
                    {step}
                  </Badge>
                  {index < blueprint.workflow.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </div>
              ))}
            </div>
            <p className="mt-5 flex items-center gap-2 text-[12px] text-slate-500">
              <Workflow className="h-4 w-4 text-purple-600" />
              Built on the same stack and design system as the inspo.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

