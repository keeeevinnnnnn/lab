/**
 *  千分位格式化
 * @param value 金额
 * @param demical 保留小数位,默认为2
 */
export const formatThousand = (
  value: number | string | undefined,
  demical: number = 2,
) => {
  let number = 0

  if (typeof value === "number" && !isNaN(value)) {
    number = value
  } else if (typeof value === "string") {
    const parsedNumber = parseFloat(value)
    if (!isNaN(parsedNumber)) {
      number = parsedNumber
    }
  }
  if (!demical) {
    number = Math.floor(number)
  }
  return number.toLocaleString("en-US", {
    minimumFractionDigits: demical ? demical : 0,
    maximumFractionDigits: demical ? demical : 0,
  })
}
