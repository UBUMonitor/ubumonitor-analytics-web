import { m } from "@/paraglide/messages"
import type { Connection, User } from "@/stores/users.svelte"
import { containsInterval } from "@/utils/datetime"
import { includeIntl } from "@/utils/i18n"
import type { NamedSelectableItem } from "@/utils/selectable"

export function createConnections(): Connection[] {
  return [
    {
      id: 0,
      name: m.date_range_within_days({ days: 2 }),
      checked: false,
      contains: containsInterval({ daysFrom: 2 }),
    },
    {
      id: 1,
      name: m.date_range_between_days_ago({ minDays: 3, maxDays: 6 }),
      checked: false,
      contains: containsInterval({ daysTo: 3, daysFrom: 6 }),
    },
    {
      id: 2,
      name: m.date_range_between_days_ago({ minDays: 7, maxDays: 12 }),
      checked: false,
      contains: containsInterval({ daysTo: 7, daysFrom: 12 }),
    },
    {
      id: 3,
      name: m.date_range_older_than({ days: 13 }),
      checked: false,
      contains: containsInterval({ daysTo: 13 }),
    },
  ]
}

export function filterUsers(
  users: User[],
  roles: NamedSelectableItem[],
  groups: NamedSelectableItem[],
  userFilter: string,
  connections: Connection[],
): User[] {
  const rolesIds = new Set(roles.filter(({ checked }) => checked).map(({ id }) => id))
  const groupsIds = new Set(groups.filter(({ checked }) => checked).map(({ id }) => id))
  const connectionsIntervals = connections.filter(({ checked }) => checked)

  if (
    rolesIds.size === 0 &&
    groupsIds.size === 0 &&
    userFilter === "" &&
    connectionsIntervals.length === 0
  ) {
    return users
  }

  return users.filter(({ roles: userRoles, groups: userGroups, name, lastCourseAccess }) => {
    const matchesRole = rolesIds.size === 0 || userRoles.some((roleId) => rolesIds.has(roleId))
    const matchesGroup =
      groupsIds.size === 0 || userGroups.some((groupId) => groupsIds.has(groupId))
    const matchesFilter = userFilter === "" || includeIntl(name, userFilter)
    const matchesConnection =
      connectionsIntervals.length === 0 ||
      connectionsIntervals.some(({ contains }) => contains(lastCourseAccess))

    return matchesRole && matchesGroup && matchesFilter && matchesConnection
  })
}
