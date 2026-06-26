import React, {useState} from "react";
import {Select, Image, Box} from "@mantine/core";
import chevron from "../../Assets/chevron.png";

interface ButtonMenuProps {
    name: string;
    setDropDownSearch: any;
    data: any;
}

export const ButtonMenu: React.FC<ButtonMenuProps> = ({
                                                          name,
                                                          setDropDownSearch,
                                                          data,
                                                      }) => {
    console.log(name.toLocaleLowerCase(), 'name.toLocaleLowerCase()')
    const [hasValidSelection, setHasValidSelection] = useState(false);
    const handleChange = (value: string | null) => {
        setDropDownSearch((prev: any) => {
            if (name === "Shift Type") {
                return {
                    ...prev,
                    shiftType: value,
                };
            } else if (name === 'Log ID') {
                return {
                    ...prev,
                    log: value
                }
            }
            else if (name === 'Ride ID') {
              return {
                ...prev,
                ride: value
              }
            }
            else if (name === 'Car') {
              return {
                ...prev,
                car: value
              }
            }
            return {
                ...prev,
                [name.toLocaleLowerCase()]: value,
            };
        });
        setHasValidSelection(data?.includes(value || ""));
    };

    return (
        <Box className="flex-1">
            <Select
                placeholder={name}
                label={name}
                data={data}
                rightSectionWidth={40}
                searchable
                clearable
                onChange={handleChange}
                onClear={() => setHasValidSelection(false)}
                styles={{
                    label: {fontWeight: "400", fontSize: "14px"},
                    input: {
                        backgroundColor: "transparent",
                        fontSize: "16px",
                        width: "",
                    },
                }}
                rightSection={
                    !hasValidSelection && <Image src={chevron} h={27} w={27}/>
                }
                size="md"
            />
        </Box>
    );
};

export default ButtonMenu;
