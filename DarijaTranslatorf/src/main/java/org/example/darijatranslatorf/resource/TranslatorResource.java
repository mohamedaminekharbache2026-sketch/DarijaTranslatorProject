
package org.example.darijatranslatorf.resource;

import jakarta.inject.Inject;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import org.example.darijatranslatorf.dto.TranslationRequest;
import org.example.darijatranslatorf.dto.TranslationResponse;
import org.example.darijatranslatorf.service.TranslatorService;

@Path("/translator")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed("USER")
public class TranslatorResource {

    @Inject
    private TranslatorService translatorService;

    @POST
    @Path("/translate")
    public Response translate(TranslationRequest request) {

        // Vérifier le texte reçu
        if (request == null ||
                request.getText() == null ||
                request.getText().isBlank()) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\":\"Text is required\"}")
                    .build();
        }

        try {

            // Appeler le service de traduction
            String result =
                    translatorService.translate(request.getText());

            // Vérifier le résultat
            if (result == null || result.isBlank()) {
                return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                        .entity("{\"error\":\"Empty translation result\"}")
                        .build();
            }

            // Retourner la traduction
            TranslationResponse response =
                    new TranslationResponse(
                            request.getText(),
                            result
                    );

            return Response.ok(response).build();

        } catch (Exception e) {

            // Afficher la véritable erreur dans WildFly
            System.err.println("===== ERREUR TRANSLATION =====");
            System.err.println("Type : " + e.getClass().getName());
            System.err.println("Message : " + e.getMessage());

            e.printStackTrace();

            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\":\"Translation failed\"}")
                    .build();
        }
    }
}
