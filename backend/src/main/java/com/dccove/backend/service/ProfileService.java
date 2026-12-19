package com.dccove.backend.service;

import com.dccove.backend.dto.request.BaseOperatorRequestDTO;
import com.dccove.backend.dto.request.BaseRequestDTO;
import com.dccove.backend.dto.request.ProfileModifyRequestDTO;
import com.dccove.backend.dto.response.OperatorQueryResponseDTO;

public interface ProfileService {

    Boolean modifyProfile(ProfileModifyRequestDTO profileModifyRequestDTO);

    OperatorQueryResponseDTO queryProfile(BaseRequestDTO baseRequestDTO);


}
