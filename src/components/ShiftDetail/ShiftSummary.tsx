import {Box, Text, Grid} from "@mantine/core";
import Classes from "./ShiftDetail.module.css";
import React, {useEffect, useMemo, useRef} from "react";
import {formatCurrency} from "../../utils/formatCurrency.ts";

type ShiftSummaryProps = {
    shiftDetails: any;
};


const CashPaymentMethods = {
    'cash': {
        key: 'cash',
        paymentMethod: 'Cash',
    },
    'fixed price': {
        key: 'fixed price',
        paymentMethod: 'Fixed Price',
    },
    'zuzahlung': {
        key: 'zuzahlung',
        paymentMethod: 'Zuzahlung',
    },
}


const CardPaymentMethods = {
    'card': {
        key: 'card',
        paymentMethod: 'Card'
    }
}


export const ShiftSummary: React.FC<ShiftSummaryProps> = ({shiftDetails}) => {

  const paymentMethodsRef = useRef<any>([]);


  useEffect(() => {
    console.log({shiftDetails}, 'shiftDetails inside ShiftSummary')
    paymentMethodsRef.current = shiftDetails.rides.flatMap((ride: any) => ride.paymentMethods);
  }, [shiftDetails]);

  console.log(paymentMethodsRef.current, 'paymentMethodsRef')


    const cashPaymentMethods = useMemo(() => {
        const cashMethods: { type: string, value: number }[] = [];
        paymentMethodsRef.current.forEach((payment: any) => {
            console.log(payment, 'payment inside forEach')
            if (Object.keys(CashPaymentMethods).some((cashMethod) => cashMethod === payment?.paymentMethod)) {
                cashMethods.push({
                    type: CashPaymentMethods[payment?.paymentMethod as keyof typeof CashPaymentMethods]?.paymentMethod,
                    value: Number(payment.price)
                })
            }
        })
        return cashMethods;
    }, [paymentMethodsRef.current]);

    const cardPaymentMethods = useMemo(() => {
        const cashMethods: { type: string, value: number }[] = [];
        paymentMethodsRef.current.forEach((payment: any) => {
            console.log(payment, 'payment inside forEach')
            if (Object.keys(CardPaymentMethods).some((cardMethod) => cardMethod === payment?.paymentMethod)) {
                cashMethods.push({
                    type: CardPaymentMethods[payment?.paymentMethod as keyof typeof CardPaymentMethods]?.paymentMethod,
                    value: Number(payment.price)
                })
            }
        })
        return cashMethods;
    }, [paymentMethodsRef.current]);


    const totalCashPaymentMethods = useMemo(() => {
        return cashPaymentMethods.reduce((acc, curr) => acc + curr.value, 0);
    }, [cashPaymentMethods])

    const totalCardPaymentMethods = useMemo(() => {
        return cardPaymentMethods.reduce((acc, curr) => acc + curr.value, 0);
    }, [cardPaymentMethods])

  console.log({cashPaymentMethods})
  console.log({cardPaymentMethods})
  console.log({totalCashPaymentMethods})
  console.log({totalCardPaymentMethods})

    return (
        <Box p="md" className={Classes.shiftSummary}>
          <Grid>
            {/* First Column */}
            <Grid.Col span={4}>
              <Box>
                <Text size="md"># of rides: <strong>{shiftDetails?.rides?.length}</strong></Text>
                <Text size="md">Type of shift: <strong>{shiftDetails?.startInformation?.schicht}</strong></Text>
                <Text size="md">Shift ID: <strong>{shiftDetails?.shiftId}</strong></Text>
                <Text size="md">Effience: <strong>100</strong></Text>
                <Text size="md">Car: <strong>{ shiftDetails?.car?.carName }</strong></Text>
                {/*<Text size="md">Driver: <strong>TestFahrer</strong></Text>*/}
              </Box>
            </Grid.Col>

            {/* Second Column */}
            <Grid.Col span={4}>
              {cashPaymentMethods.length > 0 && (
                  <Box style={{margin: '0px 0px 10px 0px'}}>
                    <Text size="md" style={{ fontWeight: 700, }} >
                      Cash Payments:
                    </Text>
                    {cashPaymentMethods.map((payment, index) => (
                        <Text key={index} size="md">
                          {payment.type}: <strong>{formatCurrency(payment.value)}</strong>
                        </Text>
                    ))}
                    <Text size="md"  style={{ fontWeight: 500, textDecoration: 'underline', margin: '5px 0px' }}>
                      Total Cash: <strong>{formatCurrency(totalCashPaymentMethods)}</strong>
                    </Text>
                  </Box>
              )}
              {cardPaymentMethods.length > 0 && (
                  <Box style={{margin: '10px 0px'}}>
                    <Text size="md" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                      Card Payments:
                    </Text>
                    {cardPaymentMethods.map((payment, index) => (
                        <Text key={index} size="md">
                          {payment.type}: <strong>{formatCurrency(payment.value)}</strong>
                        </Text>
                    ))}
                    <Text size="md" style={{ fontWeight: 500, textDecoration: 'underline', margin: '5px 0px' }}>
                      Total Card: <strong>{formatCurrency(totalCardPaymentMethods)}</strong>
                    </Text>
                  </Box>
              )}
            </Grid.Col>

            {/* Third Column */}
            <Grid.Col span={4}>
              <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Text size="md" style={{ fontWeight: 500, textDecoration: 'underline', margin: '5px 0px' }}>
                  Total Payment: <strong style={{ color: '#00B6CE' }}>{formatCurrency(totalCardPaymentMethods + totalCashPaymentMethods)}</strong>
                </Text>
              </Box>
            </Grid.Col>
          </Grid>
          <Text size="sm" mt="lg" >
            <strong>Shift Notice:</strong> {shiftDetails?.endInformation?.notice ?? ''}
          </Text>
        </Box>
    );
};
