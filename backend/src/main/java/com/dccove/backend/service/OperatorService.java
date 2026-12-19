package com.dccove.backend.service;

import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.OperatorQueryResponseDTO;

import java.util.List;

public interface OperatorService {

    String addOperator(OperatorAddRequestDTO operatorAddRequestDTO);

    OperatorQueryResponseDTO modifyOperator(OperatorModifyRequestDTO operatorModifyRequestDTO);

    List<OperatorQueryResponseDTO> queryOrSearchOperators(OperatorQueryRequestDTO operatorQueryRequestDTO);

    Boolean removeOperator(BaseOperatorRequestDTO baseOperatorRequestDTO);

    Boolean setOperatorPassword(OperatorSetPasswordModifyRequestDTO operatorSetPasswordModifyRequestDTO);
}
