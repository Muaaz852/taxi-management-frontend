import cx from "clsx";
import { useState } from "react";
import logo from "../../../Assets/logo.png";
// import logo from "../../../Assets/Favicon texi t.png";
import {
  Container,
  Avatar,
  UnstyledButton,
  Group,
  Text,
  Menu,
  Burger,
  rem,
  Image,
  ActionIcon,
  useMantineColorScheme,
  useComputedColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconLogout,
  IconSwitchHorizontal,
  IconChevronDown,
  IconSun,
  IconMoon,
} from "@tabler/icons-react";
import classes from "./Header.module.css";
import { NavLink } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";

const user = {
  name: "Admin",
  email: "",
  image: "",
};

export const Header = () => {
  const { setIsAuthenticated } = useAuth();

  const [opened, { toggle }] = useDisclosure(false);
  const [userMenuOpened, setUserMenuOpened] = useState(false);
  const logout = async () => {
    const userData = localStorage.getItem("user");
    if (userData) {
      localStorage.removeItem("user");
      setIsAuthenticated(false);
    }
  };

  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme("light", {
    getInitialValueInEffect: true,
  });
  return (
    <div className={classes.header}>
      <Container className={classes.mainSection} size="2xl">
        <Group justify="space-between">
          <Image src={logo} h={46} w={62} />
          <Burger opened={opened} onClick={toggle} hiddenFrom="xs" size="sm" />
          <Group>
            <Menu
              width={260}
              position="bottom-end"
              transitionProps={{ transition: "pop-top-right" }}
              onClose={() => setUserMenuOpened(false)}
              onOpen={() => setUserMenuOpened(true)}
              withinPortal
            >
              <Menu.Target>
                <UnstyledButton
                  className={cx(classes.user, {
                    [classes.userActive]: userMenuOpened,
                  })}
                >
                  <Group gap={7}>
                    <Avatar
                      src={user.image}
                      alt={user.name}
                      radius="xl"
                      size={30}
                    />
                    <Text fw={500} size="sm" lh={1} mr={3}>
                      {user.name}
                    </Text>
                    <IconChevronDown
                      style={{ width: rem(12), height: rem(12) }}
                      stroke={1.5}
                    />
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Settings</Menu.Label>
                <NavLink to="/reset-password">
                  <Menu.Item
                    leftSection={
                      <IconSwitchHorizontal
                        style={{ width: rem(16), height: rem(16) }}
                        stroke={1.5}
                      />
                    }
                  >
                    Change Password
                  </Menu.Item>
                </NavLink>
                <Menu.Item
                  onClick={logout}
                  leftSection={
                    <IconLogout
                      style={{ width: rem(16), height: rem(16) }}
                      stroke={1.5}
                    />
                  }
                >
                  Logout
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
            <Group justify="center">
              <ActionIcon
                onClick={() =>
                  setColorScheme(
                    computedColorScheme === "light" ? "dark" : "light"
                  )
                }
                variant="default"
                size="xl"
                aria-label="Toggle color scheme"
              >
                <IconSun
                  className={cx(classes.icon, classes.light)}
                  stroke={1.5}
                />
                <IconMoon
                  className={cx(classes.icon, classes.dark)}
                  stroke={1.5}
                />
              </ActionIcon>
            </Group>
          </Group>
        </Group>
      </Container>
    </div>
  );
};
