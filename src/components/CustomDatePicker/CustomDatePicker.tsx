import { Box, Button, Image } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import Calender from "../../Assets/Calender.png";
import { useRef } from "react";
interface CustomDatePickerProps {
  dateRange: [Date | null, Date | null];
  setDateRange: (dateRange: [Date | null, Date | null]) => void;
}
export const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  dateRange,
  setDateRange,
}) => {
  const hasValidSelection = dateRange[0] !== null && dateRange[1] !== null;
  const datePickerRef = useRef<any>(null);
  const handleChange = (val: [Date | null, Date | null]) => {
    console.log(val, 'date ')
    setDateRange(val);
  };

  const handleClick = () => {
    console.log(datePickerRef.current);

    datePickerRef.current?.click();
  };
  return (
    <Box className="flex-1">
      <DatePickerInput
        label="Date"
        type="range"
        ref={datePickerRef}
        clearable
        allowSingleDateInRange
        placeholder="mm/dd/yyyy"
        value={dateRange}
        valueFormat="MM/DD/YYYY"
        onChange={handleChange}
        rightSection={
          !hasValidSelection && (
            <Button
              onClick={handleClick}
              style={{ background: "none", border: "none", padding: 0 }}
            >
              <Image src={Calender} h={27} w={27} />
            </Button>
          )
        }
        size="md"
        styles={{
          label: { fontWeight: "400", fontSize: "14px" },
          input: {
            backgroundColor: "transparent",
            fontSize: "16px",
          },
        }}
      />
    </Box>
  );
};

export default CustomDatePicker;
