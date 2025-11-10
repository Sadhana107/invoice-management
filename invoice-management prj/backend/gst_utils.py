def calculate_gst(total_price, gst_rate, state_code_buyer, state_code_seller):
    gst_amount = total_price * gst_rate / 100

    if state_code_buyer == state_code_seller:
        cgst = gst_amount / 2
        sgst = gst_amount / 2
        igst = 0
    else:
        cgst = 0
        sgst = 0
        igst = gst_amount

    return {
        'cgst': cgst,
        'sgst': sgst,
        'igst': igst
    }
