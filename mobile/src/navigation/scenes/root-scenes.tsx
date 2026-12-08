import { ROUTES } from '@navigation/config/route-names'
import {
  commonModalSlides,
  commonScreens,
  devScreens,
  notLoggedInModalSlides,
  notLoggedInScreens,
  userModalSlides,
  userScreens
} from '@navigation/config/routes'
import { type RootStackRoutes, screenOptions } from '@navigation/config/type'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Colors } from '@theme/colors'
import { useAuthStatus } from 'store/use-auth.store'

const { Group, Navigator, Screen } =
  createNativeStackNavigator<RootStackRoutes>()

type ScreenMap = Record<string, unknown>

function renderScreens(screens: ScreenMap) {
  return Object.entries(screens).map(([name, component]) => (
    <Screen
      component={component as () => React.JSX.Element}
      key={name}
      name={name as keyof RootStackRoutes}
      options={screenOptions[name]}
    />
  ))
}

/**
 * Auth gate: only the stack that matches the session is mounted, so a signed-out
 * user can never navigate into the app (and signing out drops all app screens).
 * Forms aren't routes: they open as floating sheets (see `features/form-sheets`).
 */
export function RootScenes(): React.JSX.Element | null {
  const status = useAuthStatus()

  // The native splash screen stays up while the session is restored.
  if (status === 'restoring') {
    return null
  }

  const signedIn = status === 'signedIn'

  return (
    <Navigator
      initialRouteName={signedIn ? ROUTES.MainTabs : ROUTES.Signin}
      screenOptions={{
        contentStyle: { backgroundColor: Colors.background },
        headerShown: false
      }}
    >
      {signedIn ? (
        <>
          <Group>{renderScreens({ ...userScreens, ...commonScreens })}</Group>
          <Group>
            {renderScreens({ ...userModalSlides, ...commonModalSlides })}
          </Group>
        </>
      ) : (
        <>
          <Group>
            {renderScreens({
              ...notLoggedInScreens,
              ...commonScreens,
              ...(__DEV__ ? devScreens : null)
            })}
          </Group>
          <Group>
            {renderScreens({ ...notLoggedInModalSlides, ...commonModalSlides })}
          </Group>
        </>
      )}
    </Navigator>
  )
}
