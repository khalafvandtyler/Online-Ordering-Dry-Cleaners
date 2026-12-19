import addressUtil from '@/utils/addressUtil';
import labelFormat from '@/utils/labelFormat';
import localeUtil from '@/utils/localeUtil';
import dateUtil from '@/utils/dateUtil';
import { CATEGORY_CONFIG } from "@/sections/item/ItemsCategorySections";
import phoneUtil from '@/utils/phoneUtil';

export default function PrintOrder({order,
    printSize = "80mm", // "58mm" | "80mm" | "LETTER"
    t, i18n
    }
) {

    // =========================
    // CREATE IFRAME
    // =========================
    const iframe = document.createElement("iframe");

    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";

    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow.document;

    if (!doc) return;

    // =========================
    // PAPER CONFIG
    // =========================
    const paperConfig = {
        "58mm": {
            pageSize: "58mm auto",
            bodyWidth: "58mm",
            padding: "2mm",
            fontSize: "10px",
            titleSize: "13px"
        },

        "80mm": {
            pageSize: "80mm auto",
            bodyWidth: "80mm",
            padding: "4mm",
            fontSize: "12px",
            titleSize: "16px"
        },

        "LETTER": {
            pageSize: "Letter auto",
            bodyWidth: "100%",
            padding: "4mm",
            fontSize: "12px",
            titleSize: "16px"
        }
    };

    const config =
        paperConfig[printSize] ||
        paperConfig["LETTER"];

    // =========================
    // INIT DOCUMENT
    // =========================
    doc.open();

    doc.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Print Order</title>
        </head>
        <body></body>
        </html>
    `);

    doc.close();

    // =========================
    // STYLES
    // =========================
    const style = doc.createElement("style");

    style.textContent = `
        @page {
            size: ${config.pageSize};
            margin: 0;
        }

        html, body {
            width: ${config.bodyWidth};
            margin: 0;
            padding: 0;
            background: #fff;
            font-family: Arial, sans-serif;
        }

        body {
            padding: ${config.padding};
            box-sizing: border-box;
            font-size: ${config.fontSize};
            color: #000;
        }

        * {
            box-sizing: border-box;
        }

        .section {
            width: 100%;
            padding: 4px 0 8px 0;
            margin-bottom: 8px;
            border-bottom: 1px solid #000;
            word-break: break-word;
        }

        .title {
            font-size: ${config.titleSize};
            font-weight: bold;
            margin-bottom: 6px;
            margin-top: 6px;
        }

        .center {
            text-align: center;
        }

        .bold {
            font-weight: bold;
        }

        .row {
            margin-bottom: 4px;
        }

        .divider {
            border-top: 1px dashed #000;
            margin: 8px 0;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        td {
            padding: 3px 0;
            vertical-align: top;
        }

        .right {
            text-align: right;
        }

        .category-title { 
            font-weight: bold; 
            margin-top: 8px; 
            margin-bottom: 2px; 
            padding-bottom: 2px;
        }

        .pieces {
            font-size: 14px; 
            font-weight: bold; 
        }
    `;

    doc.head.appendChild(style);

    const moneyFormatter = (value, currency) =>
        labelFormat.moneyFormatter(
            value,
            currency,
            localeUtil.getAdminDashboardCurrentLocale(i18n)
        );

    const addSection = (content) => {
        const div = doc.createElement("div");
        div.className = "section";
        div.innerHTML = content;
        doc.body.appendChild(div);
    };

    // =========================
    // TOTAL PIECES
    // =========================
    const totalPieces = CATEGORY_CONFIG.reduce((total, { key }) => {
        const items = order?.orderItems?.[key] ?? [];

        return total + items.reduce(
            (itemTotal, item) => itemTotal + (item.quantity || 0),
            0
        );
    }, 0);

    // =========================
    // ITEM SUBTOTAL
    // =========================
    const itemSubtotal = CATEGORY_CONFIG.reduce((total, { key }) => {
        const items = order?.orderItems?.[key] ?? [];

        return total + items.reduce(
            (itemTotal, item) =>
                itemTotal + ((item.price || 0) * (item.quantity || 0)),
            0
        );
    }, 0);

    // =========================
    // ORDER SUMMARY
    // =========================
    addSection(`
        <div class="title center">
            ${t("dccove.order.section.order.number.with.colon.label")} ${order?.orderNumber}
        </div>
    `);

    // =========================
    // STORE
    // =========================
    addSection(`
        <div class="title">
            ${order.store?.name || ""}
        </div>

        <div class="row">
            ${t("dccove.order.section.phone.with.colon.label", { phone: phoneUtil.normalizeToNationalPhoneNumber(order?.store?.phone) || "" })}
        </div>

        <div class="row">
            ${t("dccove.order.section.address.with.colon.label", { address: addressUtil.formatAddress(order?.store?.address, t) })}
        </div>
    `);

    // =========================
    // CUSTOMER
    // =========================
    addSection(`
        <div class="title">
            ${t("dccove.order.section.customer.label")}
        </div>

        <div class="row">
            ${t("dccove.order.section.name.with.colon.label", { name: order?.customer?.firstName + " " + order?.customer?.lastName?.charAt(0) || "" })}
        </div>

        <div class="row">
            ${t("dccove.order.section.phone.with.colon.label", { phone: phoneUtil.normalizeToNationalPhoneNumber(order?.customer?.phone) || "" })}
        </div>
    `);

    // =========================
    // ITEMS
    // =========================
    addSection(`
        <div class="title">
            ${t("dccove.order.section.items.label")}
        </div>

        <div class="row bold pieces">
            <strong>
                ${t("dccove.order.section.total.pieces.label", { totalPieces: labelFormat.numberFormatterWithNoSeparators(totalPieces, localeUtil.getAdminDashboardCurrentLocale(i18n)) })}
            </strong>
        </div>

        ${CATEGORY_CONFIG.map(({ key, translationKey }) => {
            const items = order?.orderItems?.[key] ?? [];

            if (items.length === 0) {
                return "";
            }

            return `
                <div class="category-title">
                    ${t(translationKey)}
                </div>

                <table>
                    ${items.map(item => `
                        <tr>
                            <td>
                                ${t("dccove.order.section.item.name.quantity.label",
                                    {quantity: labelFormat.numberFormatterWithNoSeparators(item.quantity, localeUtil.getAdminDashboardCurrentLocale(i18n)), name: item.name})
                                }
                            </td>
                            <td class="right">
                                ${moneyFormatter(
                                    item.price * item.quantity,
                                    item.currency
                                )}
                            </td>
                        </tr>
                    `).join("")}
                </table>
            `;
        }).join("")}

        <br/>

        <div class="row">
            <strong>${t("dccove.order.section.item.subtotal.with.colon.label")}</strong>
            <span style="float: right;">
                ${moneyFormatter(itemSubtotal, order.currency)}
            </span>
        </div>

        ${
            order?.orderDiscounts?.length > 0
                ? `
                    <table>
                        ${order.orderDiscounts.map(discount => `
                            <tr>
                                <td>
                                    ${t("dccove.order.section.dicount.label")}
                                </td>
                                <td class="right">
                                    ${t("dccove.order.section.dicount.amount.label", { discountAmount: moneyFormatter(discount.discountTotal, order.currency)})}
                                </td>
                            </tr>
                        `).join("")}
                    </table>
                `
                : ""
        }

        <br/>

        <div className="row">
            <strong>${t("dccove.order.section.pickup.delivery.fees.label")}</strong>
            <span style="float: right;">
                ${moneyFormatter(
                    order?.pickupAndDeliveryFees || 0,
                    order.currency
                )}
            </span>
        </div>

        <div className="row">
            <strong>${t("dccove.order.section.tax.label")}</strong>
            <span style="float: right;">
                ${moneyFormatter(
                    order?.tax || 0,
                    order.currency
                )}
            </span>
        </div>

        <br/>
        
        <div className="row">
            <strong>${t("dccove.order.section.total.with.colon.label")}</strong>
            <span style="float: right;">
                ${moneyFormatter(order.totalPrice, order.currency)}
            </span>
        </div>

    `);


    // =========================
    // ORDER STATUS
    // =========================

    if (order.createdTime || order.deliveredToStore || order.completedAtStore) {
        addSection(`
            <div class="title">
                ${t("dccove.order.section.order.status.label")}
            </div>
            ${
            order.createdTime
                ? `
                    <div class="row">
                        ${t("dccove.order.section.order.placed.label",
                            { date: dateUtil.longDateFormatterWithoutTimeZone(order?.createdTime, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                        )}
                    </div>
                `
                : ""
            }
            ${
            order.deliveredToStore
                ? `
                    <div class="row">
                        ${t("dccove.order.section.order.delivered.to.store.label",
                            { date: dateUtil.longDateFormatterWithoutTimeZone(order?.deliveredToStore, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                        )}
                    </div>
                `
                : ""
            }
            ${
            order.completedAtStore
                ? `
                    <div class="row">
                        ${t("dccove.order.section.order.completed.at.store.label",
                            { date: dateUtil.longDateFormatterWithoutTimeZone(order?.completedAtStore, localeUtil.getAdminDashboardCurrentLocale(i18n)) }
                        )}
                    </div>
                `
                : ""
            }
        `);
    }

    // =========================
    // PRINT
    // =========================
    setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();

        setTimeout(() => {
            document.body.removeChild(iframe);
        }, 1000);
    }, 500);
}
