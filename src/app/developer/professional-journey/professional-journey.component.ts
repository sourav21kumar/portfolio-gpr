import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { EDUCATION_ENTRY, JOURNEY_ROLES, JOURNEY_SUMMARY, JourneyRole } from '../../data/journey.data';
import { RESUME_FILE_NAME, RESUME_URL } from '../../data/profile.data';
import { RevealDirective } from '../../shared/reveal.directive';

interface TextPart {
  readonly text: string;
  readonly isHighlighted: boolean;
}

interface BulletView {
  readonly key: string;
  readonly parts: readonly TextPart[];
}

interface BulletGroupView {
  readonly label: string;
  readonly bullets: readonly BulletView[];
}

interface RoleView {
  readonly role: JourneyRole;
  readonly headingId: string;
  readonly startLabel: string;
  readonly endLabel: string;
  readonly duration: string;
  readonly bulletGroups: readonly BulletGroupView[] | null;
  readonly bullets: readonly BulletView[];
}

interface YearMonth {
  readonly year: number;
  readonly month: number;
}

/* Dates use the YYYY-MM format. A duration counts the months inclusively (Aug 2023 to Feb 2024 is 7 mos). */
function parseYearMonth(value: string | null): YearMonth {
  if (!value) {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  }
  const [year, month] = value.split('-').map(Number);
  return { year, month };
}

function formatMonthYear(value: string | null): string {
  const { year, month } = parseYearMonth(value);
  const monthName = new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'short' });
  return `${monthName} ${year}`;
}

function formatDuration(startDate: string, endDate: string | null): string {
  const start = parseYearMonth(startDate);
  const end = parseYearMonth(endDate);
  const total = Math.max(1, (end.year - start.year) * 12 + (end.month - start.month) + 1);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts: string[] = [];
  if (years) {
    parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  }
  if (months) {
    parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);
  }
  return parts.join(' ');
}

/* Text in double asterisks shows as a highlighted strong element. */
function createBulletView(bullet: string): BulletView {
  return {
    key: bullet,
    parts: bullet.split(/\*\*(.+?)\*\*/g).map((text, index) => ({ text, isHighlighted: index % 2 === 1 })),
  };
}

function createRoleView(role: JourneyRole): RoleView {
  return {
    role,
    headingId: `jrn-role-${role.id}`,
    startLabel: formatMonthYear(role.startDate),
    endLabel: role.endDate ? formatMonthYear(role.endDate) : 'Present',
    duration: formatDuration(role.startDate, role.endDate),
    bulletGroups: role.bulletGroups
      ? role.bulletGroups.map(group => ({ label: group.label, bullets: group.bullets.map(createBulletView) }))
      : null,
    bullets: (role.bullets ?? []).map(createBulletView),
  };
}

/** Shows the career timeline, the resume link and the education card. */
@Component({
  selector: 'app-professional-journey',
  imports: [RevealDirective],
  templateUrl: './professional-journey.component.html',
  styleUrl: './professional-journey.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class ProfessionalJourneyComponent {
  protected readonly summary = JOURNEY_SUMMARY;
  protected readonly education = EDUCATION_ENTRY;
  protected readonly roles: readonly RoleView[] = JOURNEY_ROLES.map(createRoleView);
  protected readonly resumeURL = RESUME_URL;
  protected readonly resumeFileName = RESUME_FILE_NAME;
}
